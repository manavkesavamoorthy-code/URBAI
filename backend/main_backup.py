
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import sqlite3
import os
import re
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables before importing authentication
load_dotenv(Path(__file__).resolve().parent / ".env")

from auth.routes import router as auth_router
from auth.routes import get_current_user, require_roles

from ai.lingua import detect_language


# ==========================================
# APP CONFIGURATION
# ==========================================

app = FastAPI(title="URBAI API", version="1.0.0")
app.include_router(auth_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = os.path.join(os.path.dirname(__file__), "urbai.db")


# ==========================================
# AI CONFIGURATION
# ==========================================

CATEGORIES = {
    "Water": [
        "water", "pipe", "leak", "drinking", "tap",
        "தண்ணீர்", "குடிநீர்", "குழாய்"
    ],
    "Roads": [
        "road", "pothole", "street", "bridge", "traffic",
        "சாலை", "குழி"
    ],
    "Electricity": [
        "electricity", "power", "current", "wire",
        "streetlight", "மின்சாரம்"
    ],
    "Sanitation": [
        "garbage", "waste", "drain", "sewage", "toilet",
        "குப்பை", "கழிவு"
    ],
    "Health": [
        "hospital", "health", "clinic", "medicine",
        "மருத்துவமனை"
    ],
    "Police": [
        "police", "theft", "crime", "harassment",
        "திருட்டு", "காவல்"
    ],
}

URGENT_WORDS = [
    "emergency", "urgent", "danger", "accident",
    "fire", "collapsed", "injured", "life-threatening",
    "critical",
    "அவசரம்", "அவசர", "விபத்து", "ஆபத்து",
    "உடனடியாக", "உடனே", "உயிருக்கு ஆபத்து"
]

HIGH_WORDS = [
    "broken", "overflow", "blocked", "outage",
    "unsafe", "flood", "leaking",
    "தடை", "வெள்ளம்", "கசிவு",
    "தேங்கி", "உடைந்த", "நிரம்பி"
]

DEPARTMENTS = [
    "Water",
    "Roads",
    "Electricity",
    "Sanitation",
    "Health",
    "Police"
]

ALLOWED_STATUSES = [
    "Submitted",
    "Under Review",
    "Assigned",
    "In Progress",
    "Resolved",
    "Rejected"
]


# ==========================================
# DATABASE
# ==========================================

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS petitions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                citizen_name TEXT NOT NULL,
                contact TEXT,
                location TEXT NOT NULL,
                description TEXT NOT NULL,
                language TEXT,
                category TEXT NOT NULL,
                urgency TEXT NOT NULL,
                summary TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Submitted',
                created_at TEXT NOT NULL,
                assigned_department TEXT,
                assigned_at TEXT,
                citizen_user_id INTEGER
            )
        """)

        columns = [
            row["name"]
            for row in conn.execute(
                "PRAGMA table_info(petitions)"
            ).fetchall()
        ]

        if "assigned_department" not in columns:
            conn.execute(
                "ALTER TABLE petitions ADD COLUMN assigned_department TEXT"
            )

        if "assigned_at" not in columns:
            conn.execute(
                "ALTER TABLE petitions ADD COLUMN assigned_at TEXT"
            )

        if "citizen_user_id" not in columns:
            conn.execute(
                "ALTER TABLE petitions ADD COLUMN citizen_user_id INTEGER"
            )

        conn.commit()


initialize_database()


# ==========================================
# REQUEST MODELS
# ==========================================

class PetitionCreate(BaseModel):
    citizen_name: str = Field(min_length=2, max_length=100)
    contact: Optional[str] = None
    location: str = Field(min_length=2, max_length=200)
    description: str = Field(min_length=10, max_length=5000)
    language: Optional[str] = "English"


class StatusUpdate(BaseModel):
    status: str


class DepartmentAssignment(BaseModel):
    department: str


# ==========================================
# ACCESS CONTROL HELPERS
# ==========================================

def check_department_access(user, petition):
    if user["role"] == "department":
        if (
            not user.get("department")
            or petition["assigned_department"] != user["department"]
        ):
            raise HTTPException(
                status_code=403,
                detail="You can only access petitions assigned to your department."
            )


def get_petition_or_404(petition_id: int):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM petitions WHERE id = ?",
            (petition_id,)
        ).fetchone()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Petition not found"
        )

    return dict(row)


# ==========================================
# CONNECT - DUPLICATE DETECTION
# ==========================================

def find_duplicate_petitions(
    description: str,
    category: str,
    location: str
):
    stop_words = {
        "the", "is", "a", "an", "and", "in", "on", "at",
        "there", "near", "our", "to", "of", "for", "with",
        "this", "that", "are", "has", "have"
    }

    def tokenize(text):
        words = re.findall(
            r"[^\W_]+",
            text.lower(),
            flags=re.UNICODE
        )
        return {
            word for word in words
            if word not in stop_words
        }

    new_words = tokenize(description)
    matches = []

    with get_db() as conn:
        existing = conn.execute("""
            SELECT id, description, category, location, status
            FROM petitions
        """).fetchall()

    for petition in existing:
        if petition["category"] != category:
            continue

        old_words = tokenize(petition["description"])

        if not new_words or not old_words:
            continue

        similarity = (
            len(new_words & old_words)
            / len(new_words | old_words)
        )

        same_location = (
            petition["location"].strip().lower()
            == location.strip().lower()
        )

        if similarity >= 0.25 or (
            similarity >= 0.15 and same_location
        ):
            matches.append({
                "petition_id": petition["id"],
                "similarity": round(similarity * 100, 2),
                "location": petition["location"],
                "status": petition["status"]
            })

    return sorted(
        matches,
        key=lambda item: item["similarity"],
        reverse=True
    )


# ==========================================
# TRIAGE + EVIDENCE
# ==========================================

def analyze_petition(description: str):

    text = description.lower()

    category = "General"
    best_score = 0
    detected_category_keywords = []

    for department, keywords in CATEGORIES.items():
        matched = [
            word for word in keywords
            if word in text
        ]

        score = len(matched)

        if score > best_score:
            best_score = score
            category = department
            detected_category_keywords = matched

    urgent_matches = [
        word for word in URGENT_WORDS
        if word in text
    ]

    high_matches = [
        word for word in HIGH_WORDS
        if word in text
    ]

    if urgent_matches:
        urgency = "Critical"
        urgency_reason = (
            "Emergency-related language was detected."
        )
        urgency_keywords = urgent_matches

    elif high_matches:
        urgency = "High"
        urgency_reason = (
            "The complaint describes a potentially serious issue."
        )
        urgency_keywords = high_matches

    elif best_score > 0:
        urgency = "Medium"
        urgency_reason = (
            "A civic infrastructure or public service issue was identified."
        )
        urgency_keywords = []

    else:
        urgency = "Low"
        urgency_reason = (
            "No recognised urgency indicators were detected."
        )
        urgency_keywords = []

    summary = re.sub(
        r"\s+",
        " ",
        description
    ).strip()

    if len(summary) > 180:
        summary = summary[:177] + "..."

    evidence = {
        "category_reason": (
            f"Detected {category}-related keywords."
            if detected_category_keywords
            else "No recognised department keywords were detected."
        ),
        "category_keywords": detected_category_keywords,
        "urgency_reason": urgency_reason,
        "urgency_keywords": urgency_keywords,
        "recommended_action": {
            "Critical": (
                "Immediate official review and priority assignment."
            ),
            "High": (
                "Prioritised review by the responsible department."
            ),
            "Medium": (
                "Review and assign to the relevant department."
            ),
            "Low": (
                "Add to the regular petition review queue."
            )
        }[urgency]
    }

    return category, urgency, summary, evidence


# ==========================================
# ROOT AND HEALTH
# ==========================================

@app.get("/")
def root():
    return {
        "message": "URBAI AI Civic Grievance Platform",
        "status": "running"
    }


@app.get("/health")
def health():
    return {"status": "ok"}


# ==========================================
# CITIZEN - CREATE PETITION
# ==========================================

@app.post("/petitions")
def create_petition(
    petition: PetitionCreate,
    current_user: dict = Depends(require_roles("citizen"))
):

    category, urgency, summary, evidence = analyze_petition(
        petition.description
    )

    language_result = detect_language(
        petition.description
    )

    detected_language = language_result["language"]
    language_confidence = language_result["confidence"]

    duplicates = find_duplicate_petitions(
        petition.description,
        category,
        petition.location
    )

    created_at = datetime.now().isoformat()

    # Use the authenticated account identity, not a name supplied
    # by the request body.
    citizen_name = current_user["full_name"]

    with get_db() as conn:
        cursor = conn.execute("""
            INSERT INTO petitions (
                citizen_name,
                contact,
                location,
                description,
                language,
                category,
                urgency,
                summary,
                status,
                created_at,
                citizen_user_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            citizen_name,
            petition.contact,
            petition.location,
            petition.description,
            detected_language,
            category,
            urgency,
            summary,
            "Submitted",
            created_at,
            current_user["id"]
        ))

        petition_id = cursor.lastrowid
        conn.commit()

    return {
        "message": "Petition submitted successfully",
        "petition_id": petition_id,
        "category": category,
        "urgency": urgency,
        "summary": summary,
        "evidence": evidence,
        "status": "Submitted",
        "potential_duplicates": duplicates,
        "language": detected_language,
        "language_confidence": language_confidence
    }


# ==========================================
# ROLE-BASED PETITION LIST
# ==========================================

@app.get("/petitions")
def get_petitions(
    status: Optional[str] = None,
    category: Optional[str] = None,
    assigned_department: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):

    role = current_user["role"]

    query = "SELECT * FROM petitions WHERE 1=1"
    params = []

    # Citizens can see only their own petitions.
    if role == "citizen":
        query += " AND citizen_user_id = ?"
        params.append(current_user["id"])

    # Department users can see only their own department's queue.
    elif role == "department":
        department = current_user.get("department")

        if not department:
            raise HTTPException(
                status_code=403,
                detail="No department is assigned to this account."
            )

        query += " AND assigned_department = ?"
        params.append(department)

        if assigned_department and assigned_department != department:
            raise HTTPException(
                status_code=403,
                detail="You cannot view another department's petitions."
            )

    # Only clerk and admin may access the complete petition list.
    elif role not in {"clerk", "admin"}:
        raise HTTPException(
            status_code=403,
            detail="You do not have permission to view petitions."
        )

    if status:
        query += " AND status = ?"
        params.append(status)

    if category:
        query += " AND category = ?"
        params.append(category)

    if assigned_department and role in {"clerk", "admin"}:
        query += " AND assigned_department = ?"
        params.append(assigned_department)

    query += " ORDER BY created_at DESC"

    with get_db() as conn:
        rows = conn.execute(query, params).fetchall()

    return [dict(row) for row in rows]


# ==========================================
# TRACK SINGLE PETITION
# ==========================================

@app.get("/petitions/{petition_id}")
def track_petition(
    petition_id: int,
    current_user: dict = Depends(get_current_user)
):

    petition = get_petition_or_404(petition_id)

    role = current_user["role"]

    if role == "citizen":
        if petition["citizen_user_id"] != current_user["id"]:
            raise HTTPException(
                status_code=403,
                detail="You can only track your own petitions."
            )

    elif role == "department":
        check_department_access(current_user, petition)

    elif role not in {"clerk", "admin"}:
        raise HTTPException(
            status_code=403,
            detail="You do not have permission to view this petition."
        )

    return petition


# ==========================================
# DEPARTMENT / ADMIN - UPDATE STATUS
# ==========================================

@app.patch("/petitions/{petition_id}/status")
def update_status(
    petition_id: int,
    update: StatusUpdate,
    current_user: dict = Depends(get_current_user)
):

    role = current_user["role"]

    if role not in {"department", "admin"}:
        raise HTTPException(
            status_code=403,
            detail="Only department users or admins can update petition status."
        )

    if update.status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid status"
        )

    petition = get_petition_or_404(petition_id)

    if role == "department":
        check_department_access(current_user, petition)

        # Department users can only progress or resolve assigned work.
        if update.status not in {"In Progress", "Resolved"}:
            raise HTTPException(
                status_code=403,
                detail="Departments can only mark petitions In Progress or Resolved."
            )

    with get_db() as conn:
        conn.execute(
            "UPDATE petitions SET status = ? WHERE id = ?",
            (update.status, petition_id)
        )
        conn.commit()

    return {
        "message": "Petition status updated",
        "petition_id": petition_id,
        "status": update.status
    }


# ==========================================
# CLERK / ADMIN - ASSIGN DEPARTMENT
# ==========================================

@app.patch("/petitions/{petition_id}/assign")
def assign_department(
    petition_id: int,
    assignment: DepartmentAssignment,
    current_user: dict = Depends(
        require_roles("clerk", "admin")
    )
):

    if assignment.department not in DEPARTMENTS:
        raise HTTPException(
            status_code=400,
            detail="Invalid department"
        )

    with get_db() as conn:
        cursor = conn.execute("""
            UPDATE petitions
            SET assigned_department = ?,
                assigned_at = ?,
                status = 'Assigned'
            WHERE id = ?
        """, (
            assignment.department,
            datetime.now().isoformat(),
            petition_id
        ))

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Petition not found"
            )

        conn.commit()

    return {
        "message": "Petition assigned successfully",
        "petition_id": petition_id,
        "department": assignment.department,
        "status": "Assigned"
    }


# ==========================================
# ADMIN / DEPARTMENT DASHBOARD ANALYTICS
# ==========================================

@app.get("/dashboard")
def dashboard(
    current_user: dict = Depends(get_current_user)
):

    role = current_user["role"]

    if role not in {"admin", "department"}:
        raise HTTPException(
            status_code=403,
            detail="Only admins and department users can access analytics."
        )

    with get_db() as conn:

        if role == "department":
            department = current_user.get("department")

            if not department:
                raise HTTPException(
                    status_code=403,
                    detail="No department is assigned to this account."
                )

            total = conn.execute(
                "SELECT COUNT(*) FROM petitions WHERE assigned_department = ?",
                (department,)
            ).fetchone()[0]

            statuses = conn.execute("""
                SELECT status, COUNT(*) AS count
                FROM petitions
                WHERE assigned_department = ?
                GROUP BY status
            """, (department,)).fetchall()

            categories = conn.execute("""
                SELECT category, COUNT(*) AS count
                FROM petitions
                WHERE assigned_department = ?
                GROUP BY category
            """, (department,)).fetchall()

            urgency = conn.execute("""
                SELECT urgency, COUNT(*) AS count
                FROM petitions
                WHERE assigned_department = ?
                GROUP BY urgency
            """, (department,)).fetchall()

            departments = [{
                "assigned_department": department,
                "count": total
            }]

        else:
            total = conn.execute(
                "SELECT COUNT(*) FROM petitions"
            ).fetchone()[0]

            statuses = conn.execute("""
                SELECT status, COUNT(*) AS count
                FROM petitions
                GROUP BY status
            """).fetchall()

            categories = conn.execute("""
                SELECT category, COUNT(*) AS count
                FROM petitions
                GROUP BY category
            """).fetchall()

            urgency = conn.execute("""
                SELECT urgency, COUNT(*) AS count
                FROM petitions
                GROUP BY urgency
            """).fetchall()

            departments = conn.execute("""
                SELECT assigned_department, COUNT(*) AS count
                FROM petitions
                WHERE assigned_department IS NOT NULL
                GROUP BY assigned_department
            """).fetchall()

    return {
        "total_petitions": total,
        "by_status": {
            row["status"]: row["count"]
            for row in statuses
        },
        "by_category": {
            row["category"]: row["count"]
            for row in categories
        },
        "by_urgency": {
            row["urgency"]: row["count"]
            for row in urgency
        },
        "by_department": {
            row["assigned_department"]: row["count"]
            for row in departments
        }
    }

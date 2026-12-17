
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, timezone
import sqlite3
import os
import re
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

from auth.routes import router as auth_router
from auth.routes import get_current_user, require_roles
from ai.lingua import detect_language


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

DEPARTMENTS = [
    "Water", "Roads", "Electricity",
    "Sanitation", "Health", "Police"
]

ALLOWED_STATUSES = [
    "Submitted", "Under Review", "Assigned",
    "In Progress", "Resolved", "Rejected"
]

CATEGORIES = {
    "Water": ["water", "pipe", "leak", "drinking", "tap", "தண்ணீர்", "குடிநீர்", "குழாய்"],
    "Roads": ["road", "pothole", "street", "bridge", "traffic", "சாலை", "குழி"],
    "Electricity": ["electricity", "power", "current", "wire", "streetlight", "மின்சாரம்"],
    "Sanitation": ["garbage", "waste", "drain", "sewage", "toilet", "குப்பை", "கழிவு"],
    "Health": ["hospital", "health", "clinic", "medicine", "மருத்துவமனை"],
    "Police": ["police", "theft", "crime", "harassment", "திருட்டு", "காவல்"],
}

URGENT_WORDS = [
    "emergency", "urgent", "danger", "accident", "fire",
    "collapsed", "injured", "life-threatening", "critical",
    "அவசரம்", "அவசர", "விபத்து", "ஆபத்து",
    "உடனடியாக", "உடனே", "உயிருக்கு ஆபத்து"
]

HIGH_WORDS = [
    "broken", "overflow", "blocked", "outage",
    "unsafe", "flood", "leaking", "தடை",
    "வெள்ளம்", "கசிவு", "தேங்கி", "உடைந்த", "நிரம்பி"
]


# ==========================================
# DATABASE
# ==========================================

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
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

        columns = {
            row["name"]
            for row in conn.execute(
                "PRAGMA table_info(petitions)"
            ).fetchall()
        }

        migrations = {
            "assigned_department": "ALTER TABLE petitions ADD COLUMN assigned_department TEXT",
            "assigned_at": "ALTER TABLE petitions ADD COLUMN assigned_at TEXT",
            "citizen_user_id": "ALTER TABLE petitions ADD COLUMN citizen_user_id INTEGER"
        }

        for column, sql in migrations.items():
            if column not in columns:
                conn.execute(sql)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS petition_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                petition_id INTEGER NOT NULL,
                old_status TEXT,
                new_status TEXT NOT NULL,
                updated_by INTEGER,
                updated_by_name TEXT NOT NULL,
                updated_by_role TEXT NOT NULL,
                remarks TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (petition_id)
                    REFERENCES petitions(id)
                    ON DELETE CASCADE
            )
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_petitions_citizen
            ON petitions(citizen_user_id)
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_petitions_department
            ON petitions(assigned_department)
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_history_petition
            ON petition_history(petition_id, created_at)
        """)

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
    remarks: Optional[str] = Field(default=None, max_length=1000)


class DepartmentAssignment(BaseModel):
    department: str
    remarks: Optional[str] = Field(default=None, max_length=1000)


# ==========================================
# COMMON HELPERS
# ==========================================

def now():
    return datetime.now(timezone.utc).isoformat()


def add_history(
    conn,
    petition_id,
    old_status,
    new_status,
    user,
    remarks=None
):
    conn.execute("""
        INSERT INTO petition_history (
            petition_id,
            old_status,
            new_status,
            updated_by,
            updated_by_name,
            updated_by_role,
            remarks,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        petition_id,
        old_status,
        new_status,
        user.get("id"),
        user.get("full_name", "System"),
        user.get("role", "system"),
        remarks,
        now()
    ))


def get_petition_or_404(petition_id):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM petitions WHERE id = ?",
            (petition_id,)
        ).fetchone()

    if not row:
        raise HTTPException(404, "Petition not found")

    return dict(row)


def check_petition_access(user, petition):
    role = user["role"]

    if role == "citizen":
        if petition["citizen_user_id"] != user["id"]:
            raise HTTPException(
                403, "You can only access your own petitions."
            )

    elif role == "department":
        if (
            not user.get("department")
            or petition["assigned_department"] != user["department"]
        ):
            raise HTTPException(
                403,
                "You can only access petitions assigned to your department."
            )

    elif role not in {"clerk", "admin"}:
        raise HTTPException(403, "Access denied")


# ==========================================
# DUPLICATE DETECTION
# ==========================================

def find_duplicate_petitions(description, category, location):
    stop_words = {
        "the", "is", "a", "an", "and", "in", "on", "at",
        "there", "near", "our", "to", "of", "for", "with",
        "this", "that", "are", "has", "have"
    }

    def tokenize(text):
        words = re.findall(r"[^\W_]+", text.lower(), flags=re.UNICODE)
        return {word for word in words if word not in stop_words}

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

        similarity = len(new_words & old_words) / len(new_words | old_words)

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
# AI TRIAGE
# ==========================================

def analyze_petition(description):
    text = description.lower()

    category = "General"
    best_score = 0
    detected_keywords = []

    for department, keywords in CATEGORIES.items():
        matched = [word for word in keywords if word in text]

        if len(matched) > best_score:
            best_score = len(matched)
            category = department
            detected_keywords = matched

    urgent_matches = [word for word in URGENT_WORDS if word in text]
    high_matches = [word for word in HIGH_WORDS if word in text]

    if urgent_matches:
        urgency = "Critical"
        urgency_reason = "Emergency-related language was detected."
        urgency_keywords = urgent_matches
    elif high_matches:
        urgency = "High"
        urgency_reason = "The complaint describes a potentially serious issue."
        urgency_keywords = high_matches
    elif best_score:
        urgency = "Medium"
        urgency_reason = "A civic infrastructure or public service issue was identified."
        urgency_keywords = []
    else:
        urgency = "Low"
        urgency_reason = "No recognised urgency indicators were detected."
        urgency_keywords = []

    summary = re.sub(r"\s+", " ", description).strip()
    if len(summary) > 180:
        summary = summary[:177] + "..."

    evidence = {
        "category_reason": (
            f"Detected {category}-related keywords."
            if detected_keywords
            else "No recognised department keywords were detected."
        ),
        "category_keywords": detected_keywords,
        "urgency_reason": urgency_reason,
        "urgency_keywords": urgency_keywords,
        "recommended_action": {
            "Critical": "Immediate official review and priority assignment.",
            "High": "Prioritised review by the responsible department.",
            "Medium": "Review and assign to the relevant department.",
            "Low": "Add to the regular petition review queue."
        }[urgency]
    }

    return category, urgency, summary, evidence


# ==========================================
# ROOT / HEALTH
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
# CITIZEN: CREATE PETITION
# ==========================================

@app.post("/petitions")
def create_petition(
    petition: PetitionCreate,
    current_user: dict = Depends(require_roles("citizen"))
):
    category, urgency, summary, evidence = analyze_petition(
        petition.description
    )

    language_result = detect_language(petition.description)
    detected_language = language_result["language"]

    duplicates = find_duplicate_petitions(
        petition.description,
        category,
        petition.location
    )

    created_at = now()

    with get_db() as conn:
        cursor = conn.execute("""
            INSERT INTO petitions (
                citizen_name, contact, location, description,
                language, category, urgency, summary,
                status, created_at, citizen_user_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            current_user["full_name"],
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

        add_history(
            conn,
            petition_id,
            None,
            "Submitted",
            current_user,
            "Petition submitted successfully."
        )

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
        "language_confidence": language_result["confidence"]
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

    if role == "citizen":
        query += " AND citizen_user_id = ?"
        params.append(current_user["id"])

    elif role == "department":
        department = current_user.get("department")

        if not department:
            raise HTTPException(403, "No department assigned.")

        if assigned_department and assigned_department != department:
            raise HTTPException(403, "Cannot view another department.")

        query += " AND assigned_department = ?"
        params.append(department)

    elif role not in {"clerk", "admin"}:
        raise HTTPException(403, "Access denied")

    if status:
        if status not in ALLOWED_STATUSES:
            raise HTTPException(400, "Invalid status filter")
        query += " AND status = ?"
        params.append(status)

    if category:
        query += " AND category = ?"
        params.append(category)

    if assigned_department and role in {"clerk", "admin"}:
        if assigned_department not in DEPARTMENTS:
            raise HTTPException(400, "Invalid department filter")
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
    check_petition_access(current_user, petition)
    return petition


# ==========================================
# PETITION TIMELINE / STATUS HISTORY
# ==========================================

@app.get("/petitions/{petition_id}/history")
def get_petition_history(
    petition_id: int,
    current_user: dict = Depends(get_current_user)
):
    petition = get_petition_or_404(petition_id)
    check_petition_access(current_user, petition)

    with get_db() as conn:
        rows = conn.execute("""
            SELECT
                id, petition_id, old_status, new_status,
                updated_by, updated_by_name, updated_by_role,
                remarks, created_at
            FROM petition_history
            WHERE petition_id = ?
            ORDER BY created_at ASC, id ASC
        """, (petition_id,)).fetchall()

    return {
        "petition_id": petition_id,
        "current_status": petition["status"],
        "history": [dict(row) for row in rows]
    }


# ==========================================
# STATUS UPDATE
# ==========================================

@app.patch("/petitions/{petition_id}/status")
def update_status(
    petition_id: int,
    update: StatusUpdate,
    current_user: dict = Depends(get_current_user)
):
    role = current_user["role"]

    if role not in {"clerk", "department", "admin"}:
        raise HTTPException(403, "You cannot update petition status.")

    if update.status not in ALLOWED_STATUSES:
        raise HTTPException(400, "Invalid status")

    petition = get_petition_or_404(petition_id)
    check_petition_access(current_user, petition)

    if role == "clerk" and update.status != "Under Review":
        raise HTTPException(
            403,
            "Clerks can only move petitions to Under Review."
        )

    if role == "department" and update.status not in {
        "In Progress", "Resolved"
    }:
        raise HTTPException(
            403,
            "Departments can only mark petitions In Progress or Resolved."
        )

    if update.status == "Resolved" and not (
        update.remarks and update.remarks.strip()
    ):
        raise HTTPException(
            400,
            "Resolution remarks are required when resolving a petition."
        )

    old_status = petition["status"]

    if old_status == update.status:
        return {
            "message": "Petition already has this status.",
            "petition_id": petition_id,
            "status": old_status
        }

    with get_db() as conn:
        conn.execute(
            "UPDATE petitions SET status = ? WHERE id = ?",
            (update.status, petition_id)
        )

        add_history(
            conn,
            petition_id,
            old_status,
            update.status,
            current_user,
            update.remarks.strip() if update.remarks else None
        )

        conn.commit()

    return {
        "message": "Petition status updated",
        "petition_id": petition_id,
        "old_status": old_status,
        "status": update.status,
        "remarks": update.remarks
    }


# ==========================================
# CLERK / ADMIN: ASSIGN DEPARTMENT
# ==========================================

@app.patch("/petitions/{petition_id}/assign")
def assign_department(
    petition_id: int,
    assignment: DepartmentAssignment,
    current_user: dict = Depends(require_roles("clerk", "admin"))
):
    if assignment.department not in DEPARTMENTS:
        raise HTTPException(400, "Invalid department")

    petition = get_petition_or_404(petition_id)
    old_status = petition["status"]

    assignment_time = now()

    remarks = (
        assignment.remarks.strip()
        if assignment.remarks and assignment.remarks.strip()
        else f"Assigned to {assignment.department} department."
    )

    with get_db() as conn:
        conn.execute("""
            UPDATE petitions
            SET assigned_department = ?,
                assigned_at = ?,
                status = 'Assigned'
            WHERE id = ?
        """, (
            assignment.department,
            assignment_time,
            petition_id
        ))

        add_history(
            conn,
            petition_id,
            old_status,
            "Assigned",
            current_user,
            remarks
        )

        conn.commit()

    return {
        "message": "Petition assigned successfully",
        "petition_id": petition_id,
        "department": assignment.department,
        "status": "Assigned"
    }


# ==========================================
# DASHBOARD ANALYTICS
# ==========================================

@app.get("/dashboard")
def dashboard(
    current_user: dict = Depends(get_current_user)
):
    role = current_user["role"]

    if role not in {"admin", "department"}:
        raise HTTPException(
            403,
            "Only admins and department users can access analytics."
        )

    with get_db() as conn:
        if role == "department":
            department = current_user.get("department")

            if not department:
                raise HTTPException(403, "No department assigned.")

            where_clause = "WHERE assigned_department = ?"
            params = (department,)
        else:
            where_clause = ""
            params = ()

        total = conn.execute(
            f"SELECT COUNT(*) FROM petitions {where_clause}",
            params
        ).fetchone()[0]

        statuses = conn.execute(
            f"""
            SELECT status, COUNT(*) AS count
            FROM petitions {where_clause}
            GROUP BY status
            """,
            params
        ).fetchall()

        categories = conn.execute(
            f"""
            SELECT category, COUNT(*) AS count
            FROM petitions {where_clause}
            GROUP BY category
            """,
            params
        ).fetchall()

        urgency = conn.execute(
            f"""
            SELECT urgency, COUNT(*) AS count
            FROM petitions {where_clause}
            GROUP BY urgency
            """,
            params
        ).fetchall()

        if role == "admin":
            departments = conn.execute("""
                SELECT assigned_department, COUNT(*) AS count
                FROM petitions
                WHERE assigned_department IS NOT NULL
                GROUP BY assigned_department
            """).fetchall()

            staff = conn.execute("""
                SELECT role, COUNT(*) AS count
                FROM users
                WHERE role IN ('clerk', 'department')
                  AND is_active = 1
                GROUP BY role
            """).fetchall()

            total_staff = conn.execute("""
                SELECT COUNT(*) FROM users
                WHERE role IN ('clerk', 'department')
                  AND is_active = 1
            """).fetchone()[0]

            inactive_staff = conn.execute("""
                SELECT COUNT(*) FROM users
                WHERE role IN ('clerk', 'department')
                  AND is_active = 0
            """).fetchone()[0]

        else:
            departments = [{
                "assigned_department": department,
                "count": total
            }]

            staff = []
            total_staff = None
            inactive_staff = None

        resolved = conn.execute(
            f"""
            SELECT COUNT(*) FROM petitions
            {where_clause}
            {"AND" if where_clause else "WHERE"} status = 'Resolved'
            """,
            params
        ).fetchone()[0]

        pending = total - resolved

    return {
        "role": role,
        "department": current_user.get("department") if role == "department" else None,
        "total_petitions": total,
        "resolved_petitions": resolved,
        "pending_petitions": pending,
        "by_status": {
            row["status"]: row["count"] for row in statuses
        },
        "by_category": {
            row["category"]: row["count"] for row in categories
        },
        "by_urgency": {
            row["urgency"]: row["count"] for row in urgency
        },
        "by_department": {
            row["assigned_department"]: row["count"]
            for row in departments
        },
        "staff": {
            row["role"]: row["count"] for row in staff
        } if role == "admin" else None,
        "total_active_staff": total_staff,
        "total_inactive_staff": inactive_staff
    }


# ==========================================
# ADMIN: STAFF OVERVIEW
# ==========================================

@app.get("/admin/staff-overview")
def staff_overview(
    current_user: dict = Depends(require_roles("admin"))
):
    with get_db() as conn:
        rows = conn.execute("""
            SELECT
                id, full_name, email, role, department,
                is_active, created_at
            FROM users
            WHERE role IN ('clerk', 'department')
            ORDER BY created_at DESC
        """).fetchall()

    return {
        "total_staff": len(rows),
        "active_staff": sum(row["is_active"] for row in rows),
        "inactive_staff": sum(not row["is_active"] for row in rows),
        "staff": [dict(row) for row in rows]
    }

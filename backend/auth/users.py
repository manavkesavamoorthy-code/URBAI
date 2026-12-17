
import sqlite3
from pathlib import Path
from datetime import datetime, timezone

DB_PATH = Path(__file__).resolve().parent.parent / "urbai.db"

ALLOWED_ROLES = {
    "citizen",
    "clerk",
    "department",
    "admin"
}


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_users_table():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL CHECK (
                    role IN ('citizen', 'clerk', 'department', 'admin')
                ),
                department TEXT,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            )
        """)
        conn.commit()


def create_user(
    full_name: str,
    email: str,
    password_hash: str,
    role: str = "citizen",
    department: str | None = None
):
    email = email.strip().lower()
    role = role.strip().lower()

    if role not in ALLOWED_ROLES:
        raise ValueError("Invalid user role")

    if role == "department" and not department:
        raise ValueError("Department is required")

    if role != "department" and department:
        raise ValueError("Only department users can have a department")

    with get_connection() as conn:
        cursor = conn.execute("""
            INSERT INTO users (
                full_name, email, password_hash,
                role, department, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            full_name.strip(),
            email,
            password_hash,
            role,
            department,
            datetime.now(timezone.utc).isoformat()
        ))

        conn.commit()
        return cursor.lastrowid


def get_user_by_email(email: str):
    with get_connection() as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE email = ?",
            (email.strip().lower(),)
        ).fetchone()

        return dict(user) if user else None


def get_user_by_id(user_id: int):
    with get_connection() as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        return dict(user) if user else None


def list_staff():
    with get_connection() as conn:
        rows = conn.execute("""
            SELECT
                id, full_name, email, role,
                department, is_active, created_at
            FROM users
            WHERE role IN ('clerk', 'department')
            ORDER BY created_at DESC
        """).fetchall()

        return [dict(row) for row in rows]


def set_staff_active(user_id: int, is_active: bool):
    with get_connection() as conn:
        cursor = conn.execute("""
            UPDATE users
            SET is_active = ?
            WHERE id = ?
              AND role IN ('clerk', 'department')
        """, (1 if is_active else 0, user_id))

        conn.commit()
        return cursor.rowcount > 0

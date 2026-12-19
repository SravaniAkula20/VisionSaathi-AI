
import sqlite3
from pathlib import Path
from datetime import date, datetime


ROOT = Path(__file__).resolve().parents[2]
DATABASE_PATH = ROOT / "vision_saathi.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_reminder_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS reminders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                document_name TEXT NOT NULL,
                deadline TEXT NOT NULL,
                action TEXT NOT NULL,
                reminder_days_before TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


def save_deadline(
    document_name: str,
    deadline: str,
    action: str,
    reminder_days_before=None
):
    if reminder_days_before is None:
        reminder_days_before = [3, 1]

    if not document_name or not document_name.strip():
        raise ValueError("Document name is required.")

    if not action or not action.strip():
        raise ValueError("Deadline action is required.")

    try:
        deadline_date = date.fromisoformat(deadline)
    except (ValueError, TypeError):
        raise ValueError("Deadline must be in YYYY-MM-DD format.")

    if deadline_date < date.today():
        raise ValueError("Deadline cannot be in the past.")

    with get_connection() as connection:
        # Prevent duplicate deadline/action records for the same document.
        existing = connection.execute("""
            SELECT id FROM reminders
            WHERE document_name = ?
              AND deadline = ?
              AND action = ?
        """, (
            document_name.strip(),
            deadline_date.isoformat(),
            action.strip()
        )).fetchone()

        if existing:
            return existing["id"]

        cursor = connection.execute("""
            INSERT INTO reminders (
                document_name,
                deadline,
                action,
                reminder_days_before,
                created_at
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            document_name.strip(),
            deadline_date.isoformat(),
            action.strip(),
            ",".join(map(str, reminder_days_before)),
            datetime.now().isoformat()
        ))

        return cursor.lastrowid


def get_all_deadlines(document_name=None):
    with get_connection() as connection:
        if document_name:
            rows = connection.execute("""
                SELECT * FROM reminders
                WHERE document_name = ?
                ORDER BY deadline ASC
            """, (document_name,)).fetchall()
        else:
            rows = connection.execute("""
                SELECT * FROM reminders
                ORDER BY deadline ASC
            """).fetchall()

        return [dict(row) for row in rows]


def get_due_reminders():
    today = date.today()
    due_reminders = []

    for item in get_all_deadlines():
        deadline_date = date.fromisoformat(item["deadline"])

        reminder_days = [
            int(day)
            for day in item["reminder_days_before"].split(",")
        ]

        days_remaining = (deadline_date - today).days

        if days_remaining in reminder_days or days_remaining == 0:
            due_reminders.append({
                "id": item["id"],
                "document_name": item["document_name"],
                "deadline": item["deadline"],
                "action": item["action"],
                "days_remaining": days_remaining
            })

    return due_reminders


def delete_deadline(reminder_id: int):
    with get_connection() as connection:
        cursor = connection.execute("""
            DELETE FROM reminders
            WHERE id = ?
        """, (reminder_id,))

        return cursor.rowcount > 0

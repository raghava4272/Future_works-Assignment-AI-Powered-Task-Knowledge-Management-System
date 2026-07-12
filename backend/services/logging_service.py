"""
Activity logging service.
One reusable helper: log_activity(db, user_id, action, details)
Logged actions: login, document_upload, search, task_update
"""
from datetime import datetime
from sqlalchemy.orm import Session
from models.models import ActivityLog


def log_activity(db: Session, user_id: int, action: str, details: str = None) -> None:
    """Insert a row into activity_logs."""
    entry = ActivityLog(
        user_id=user_id,
        action=action,
        details=details,
        created_at=datetime.utcnow(),
    )
    db.add(entry)
    db.commit()

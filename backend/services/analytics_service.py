"""
Analytics service: aggregates task counts and most-searched queries.
"""
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func

from models.models import Task, TaskStatus, ActivityLog


def get_analytics(db: Session, top_n: int = 10) -> Dict[str, Any]:
    """
    Returns:
      - total_tasks: int
      - completed_count: int
      - pending_count: int
      - most_searched_queries: list of {query, count} sorted by count desc
    """
    total = db.query(func.count(Task.id)).scalar() or 0
    completed = (
        db.query(func.count(Task.id))
        .filter(Task.status == TaskStatus.completed)
        .scalar()
        or 0
    )
    pending = (
        db.query(func.count(Task.id))
        .filter(Task.status == TaskStatus.pending)
        .scalar()
        or 0
    )

    # Most searched queries: group activity_logs where action='search' by details
    search_rows = (
        db.query(ActivityLog.details, func.count(ActivityLog.id).label("count"))
        .filter(ActivityLog.action == "search")
        .group_by(ActivityLog.details)
        .order_by(func.count(ActivityLog.id).desc())
        .limit(top_n)
        .all()
    )

    most_searched = [{"query": row.details, "count": row.count} for row in search_rows]

    return {
        "total_tasks": total,
        "completed_count": completed,
        "pending_count": pending,
        "most_searched_queries": most_searched,
    }

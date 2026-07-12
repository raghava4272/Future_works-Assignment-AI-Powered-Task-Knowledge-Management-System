"""
Analytics router — admin only.
GET /analytics: total tasks, completed, pending, most searched queries.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from core.db import get_db
from core.deps import require_role
from models.models import User
from schemas.schemas import AnalyticsOut, SearchedQuery
from services.analytics_service import get_analytics

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("", response_model=AnalyticsOut)
def analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    """Admin only: aggregate task statistics and top search queries."""
    data = get_analytics(db)
    return AnalyticsOut(
        total_tasks=data["total_tasks"],
        completed_count=data["completed_count"],
        pending_count=data["pending_count"],
        most_searched_queries=[
            SearchedQuery(**q) for q in data["most_searched_queries"]
        ],
    )

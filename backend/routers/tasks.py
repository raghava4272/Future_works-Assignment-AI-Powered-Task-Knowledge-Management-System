"""
Task management router.
GET  /tasks?status=&assigned_to=  — list tasks (admin: all; user: own only)
POST /tasks                        — admin only: create + assign task
PATCH /tasks/{id}/status           — user: update own task status (pending→completed)
"""
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from core.db import get_db
from core.deps import get_current_user, require_role
from models.models import Task, TaskStatus, User
from schemas.schemas import TaskCreate, TaskOut, TaskStatusUpdate
from services.logging_service import log_activity

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=List[TaskOut])
def list_tasks(
    status_filter: Optional[str] = Query(None, alias="status"),
    assigned_to: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    List tasks with optional filters: ?status=pending|completed and ?assigned_to=<id>.
    Admin sees all tasks; a regular user sees only their own tasks.
    """
    query = db.query(Task)

    # RBAC: non-admins only see their own tasks
    if current_user.role.name != "admin":
        query = query.filter(Task.assigned_to == current_user.id)

    # Dynamic filtering
    if status_filter:
        try:
            ts = TaskStatus(status_filter)
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status '{status_filter}'. Use 'pending' or 'completed'.",
            )
        query = query.filter(Task.status == ts)

    if assigned_to is not None:
        query = query.filter(Task.assigned_to == assigned_to)

    return query.order_by(Task.created_at.desc()).all()


@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    """Admin only: create and assign a task to a user."""
    # Validate assignee exists
    assignee = db.query(User).filter(User.id == payload.assigned_to).first()
    if not assignee:
        raise HTTPException(
            status_code=404, detail=f"User {payload.assigned_to} not found"
        )

    task = Task(
        title=payload.title,
        description=payload.description,
        assigned_to=payload.assigned_to,
        created_by=current_user.id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.patch("/{task_id}/status", response_model=TaskOut)
def update_task_status(
    task_id: int,
    payload: TaskStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    User updates the status of their own task (pending → completed).
    Logs the update to activity_logs.
    """
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Ownership check (admins may also update any task)
    if current_user.role.name != "admin" and task.assigned_to != current_user.id:
        raise HTTPException(
            status_code=403, detail="You can only update your own tasks"
        )

    try:
        new_status = TaskStatus(payload.status)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status '{payload.status}'. Use 'pending' or 'completed'.",
        )

    task.status = new_status
    task.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(task)

    log_activity(
        db,
        current_user.id,
        "task_update",
        f"Task {task_id} status changed to {new_status.value}",
    )

    return task

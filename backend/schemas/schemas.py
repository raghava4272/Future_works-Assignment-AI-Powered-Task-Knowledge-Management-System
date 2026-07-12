from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


# ─── Auth ────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    role: str = "user"  # "admin" or "user"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: int


# ─── Documents ───────────────────────────────────────────────────────────────

class DocumentOut(BaseModel):
    id: int
    filename: str
    file_type: str
    uploaded_by: int
    uploaded_at: datetime

    class Config:
        from_attributes = True


# ─── Search ──────────────────────────────────────────────────────────────────

class SearchRequest(BaseModel):
    query: str
    top_k: int = 5


class SearchResult(BaseModel):
    chunk_text: str
    filename: str
    document_id: str
    score: float


class SearchResponse(BaseModel):
    results: List[SearchResult]


# ─── Tasks ───────────────────────────────────────────────────────────────────

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    assigned_to: int  # user id


class TaskStatusUpdate(BaseModel):
    status: str  # must be "completed"


class TaskOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: str
    assigned_to: int
    created_by: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── Analytics ───────────────────────────────────────────────────────────────

class SearchedQuery(BaseModel):
    query: str
    count: int


class AnalyticsOut(BaseModel):
    total_tasks: int
    completed_count: int
    pending_count: int
    most_searched_queries: List[SearchedQuery]

"""
Semantic search router.
POST /search — embed query → ChromaDB top-k → return ranked results.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from core.db import get_db
from core.deps import get_current_user
from models.models import User
from schemas.schemas import SearchRequest, SearchResponse, SearchResult
from services.chroma_service import search_chunks
from services.logging_service import log_activity

router = APIRouter(prefix="/search", tags=["search"])


@router.post("", response_model=SearchResponse)
def semantic_search(
    payload: SearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Embed the query with all-MiniLM-L6-v2, query ChromaDB for top-k chunks,
    return ranked results. No LLM — pure retrieval.
    Logs every search to activity_logs.
    """
    raw_results = search_chunks(query=payload.query, top_k=payload.top_k)

    # Log the search
    log_activity(db, current_user.id, "search", payload.query)

    results = [SearchResult(**r) for r in raw_results]
    return SearchResponse(results=results)

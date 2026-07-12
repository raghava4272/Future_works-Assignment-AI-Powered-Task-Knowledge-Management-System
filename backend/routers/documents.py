"""
Document upload router (admin only).
- GET /documents  — list all documents
- POST /documents — upload .txt or .pdf, chunk, embed, store in Chroma + MySQL
"""
import io
from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from core.db import get_db
from core.deps import get_current_user, require_role
from models.models import Document, User
from schemas.schemas import DocumentOut
from services.chroma_service import add_chunks
from services.logging_service import log_activity

router = APIRouter(prefix="/documents", tags=["documents"])

CHUNK_SIZE = 500  # target characters per chunk


def _chunk_text(text: str, chunk_size: int = CHUNK_SIZE) -> List[str]:
    """Split text into overlapping-free chunks of ~chunk_size characters."""
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end].strip())
        start = end
    return [c for c in chunks if c]  # drop empty chunks


def _extract_text_from_pdf(file_bytes: bytes) -> str:
    """Use pypdf to extract text from all pages."""
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(file_bytes))
    pages_text = []
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            pages_text.append(extracted)
    return "\n".join(pages_text)


@router.get("", response_model=List[DocumentOut])
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return all uploaded documents (any authenticated user can view the list)."""
    return db.query(Document).order_by(Document.uploaded_at.desc()).all()


@router.post("", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    """
    Admin-only: accept .txt or .pdf, extract text, chunk (~500 chars),
    embed chunks with all-MiniLM-L6-v2, store in ChromaDB, and record
    document metadata in MySQL.
    """
    filename = file.filename or "unknown"
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext not in ("txt", "pdf"):
        raise HTTPException(
            status_code=400, detail="Only .txt and .pdf files are supported"
        )

    file_bytes = await file.read()

    # Extract text
    if ext == "txt":
        try:
            text = file_bytes.decode("utf-8")
        except UnicodeDecodeError:
            text = file_bytes.decode("latin-1")
    else:
        text = _extract_text_from_pdf(file_bytes)

    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file")

    # Persist document metadata in MySQL
    doc = Document(
        filename=filename,
        file_type=ext,
        uploaded_by=current_user.id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Chunk → embed → store in ChromaDB
    chunks = _chunk_text(text)
    add_chunks(document_id=doc.id, filename=filename, chunks=chunks)

    # Log the upload
    log_activity(
        db,
        current_user.id,
        "document_upload",
        f"Uploaded '{filename}' ({len(chunks)} chunks)",
    )

    return doc

"""
FastAPI application entry point.
Includes CORS, all routers, and creates DB tables on startup.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.db import engine, Base
from models import models  # noqa: F401 – import to register ORM models
from routers import auth, documents, search, tasks, analytics

# Create all MySQL tables on startup (idempotent if already exist)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Task & Knowledge Management API",
    version="1.0.0",
    description="JWT-protected REST API with semantic document search via ChromaDB.",
)

# CORS — allow the Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(search.router)
app.include_router(tasks.router)
app.include_router(analytics.router)


@app.get("/", tags=["health"])
def health_check():
    return {"status": "ok", "message": "AI Task & Knowledge Management API is running"}

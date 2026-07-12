"""
Thin wrapper around a persistent ChromaDB client.
All embedding-related code uses this module to access the single collection.
"""
import chromadb
from chromadb.config import Settings as ChromaSettings

from core.config import get_settings

_settings = get_settings()

# Persistent client: data is stored on disk at CHROMA_PERSIST_PATH
_client = chromadb.PersistentClient(
    path=_settings.CHROMA_PERSIST_PATH,
)

COLLECTION_NAME = "documents"


def get_collection() -> chromadb.Collection:
    """Return (or create) the single documents collection."""
    return _client.get_or_create_collection(
        name=COLLECTION_NAME,
        metadata={"hnsw:space": "cosine"},  # use cosine similarity
    )

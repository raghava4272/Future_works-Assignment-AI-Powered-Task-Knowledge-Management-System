"""
Embedding service: loads the sentence-transformers model once at startup
and exposes helper functions to embed single strings or batches.

Model: all-MiniLM-L6-v2  (~80 MB, no external API required)
"""
from typing import List

from sentence_transformers import SentenceTransformer

# Loaded once at module import — subsequent calls reuse the in-memory model
_MODEL_NAME = "all-MiniLM-L6-v2"
_model: SentenceTransformer = SentenceTransformer(_MODEL_NAME)


def embed(text: str) -> List[float]:
    """Embed a single string and return a list of floats."""
    vector = _model.encode(text, normalize_embeddings=True)
    return vector.tolist()


def embed_batch(texts: List[str]) -> List[List[float]]:
    """Embed a list of strings and return a list of float vectors."""
    vectors = _model.encode(texts, normalize_embeddings=True, batch_size=32)
    return [v.tolist() for v in vectors]

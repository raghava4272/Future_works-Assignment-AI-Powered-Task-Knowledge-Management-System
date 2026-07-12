"""
ChromaDB service: stores document chunks and retrieves similar chunks for a query.
All embedding is done explicitly via embedding_service — no black-box auto-embedding.
"""
import uuid
from typing import List, Dict, Any

from services.embedding_service import embed, embed_batch
from vector_store import get_collection


def add_chunks(document_id: int, filename: str, chunks: List[str]) -> None:
    """
    Embed each chunk and upsert into ChromaDB.
    Each chunk gets a unique ID derived from the document_id and chunk index.
    Metadata carries {document_id, filename} for later attribution.
    """
    if not chunks:
        return

    collection = get_collection()
    embeddings = embed_batch(chunks)

    ids = [f"doc{document_id}_chunk{i}" for i in range(len(chunks))]
    metadatas = [
        {"document_id": str(document_id), "filename": filename}
        for _ in chunks
    ]

    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas,
    )


def search_chunks(query: str, top_k: int = 5) -> List[Dict[str, Any]]:
    """
    Embed the query, query ChromaDB for the top-k most similar chunks,
    and return a ranked list of dicts with chunk text, source filename,
    and the distance score (lower = more similar for cosine distance).
    """
    collection = get_collection()
    query_embedding = embed(query)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        include=["documents", "metadatas", "distances"],
    )

    # Flatten the results (query returns lists-of-lists since we sent one query)
    docs = results["documents"][0]
    metas = results["metadatas"][0]
    distances = results["distances"][0]

    ranked = []
    for doc_text, meta, dist in zip(docs, metas, distances):
        ranked.append(
            {
                "chunk_text": doc_text,
                "filename": meta.get("filename", "unknown"),
                "document_id": meta.get("document_id", ""),
                # Convert cosine distance to a similarity score (1 - distance)
                "score": round(1.0 - dist, 4),
            }
        )

    return ranked

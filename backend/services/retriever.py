import json
from typing import List

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session

from config import settings
from database import DocumentChunk
from services.embedder import get_embedding


def retrieve_relevant_chunks(question: str, db: Session) -> List[DocumentChunk]:
    query_embedding = get_embedding(question)
    chunks = db.query(DocumentChunk).all()
    if not chunks:
        return []

    compatible_chunks: List[DocumentChunk] = []
    embeddings = []
    expected_dimensions = len(query_embedding)

    for chunk in chunks:
        try:
            emb = json.loads(chunk.embedding)
        except json.JSONDecodeError:
            continue

        if len(emb) != expected_dimensions:
            continue

        compatible_chunks.append(chunk)
        embeddings.append(emb)

    if not compatible_chunks:
        return []

    embeddings = np.array(embeddings)
    query_emb = np.array(query_embedding).reshape(1, -1)
    similarities = cosine_similarity(query_emb, embeddings)[0]

    top_indices = np.argsort(similarities)[-settings.top_k:][::-1]
    return [compatible_chunks[i] for i in top_indices]

import json
from typing import List

from config import settings
from services.gemini import post_json

EMBED_MODEL = settings.embed_model


def get_embedding(text: str) -> List[float]:
    response = post_json(
        EMBED_MODEL,
        "embedContent",
        {
            "model": f"models/{EMBED_MODEL}",
            "content": {
                "parts": [{"text": text}],
            },
            "taskType": "RETRIEVAL_QUERY",
        },
    )
    return response["embedding"]["values"]


def get_embeddings(texts: List[str]) -> List[List[float]]:
    if not texts:
        return []

    response = post_json(
        EMBED_MODEL,
        "batchEmbedContents",
        {
            "requests": [
                {
                    "model": f"models/{EMBED_MODEL}",
                    "content": {
                        "parts": [{"text": text}],
                    },
                    "taskType": "RETRIEVAL_DOCUMENT",
                }
                for text in texts
            ]
        },
    )
    return [item["values"] for item in response.get("embeddings", [])]


def embed_chunks(chunks: List[dict]) -> List[dict]:
    embeddings = get_embeddings([chunk["content"] for chunk in chunks])
    if len(embeddings) != len(chunks):
        raise RuntimeError("Gemini embedding count did not match the number of chunks")

    for chunk, embedding in zip(chunks, embeddings):
        chunk['embedding'] = json.dumps(embedding)
    return chunks

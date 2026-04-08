from collections import defaultdict
from typing import Dict, List

from config import settings
from database import DocumentChunk
from services.gemini import post_json

SYSTEM_PROMPT = """You are a helpful, natural-sounding assistant.

For factual questions, answer only from the provided context.
If the answer is not present in the context, say briefly that you could not find it in the uploaded documents.
Write like a normal chat assistant: clear, direct, and conversational.
If the context contains multiple documents, keep them clearly separated.
Use short headings when helpful, especially when summarizing more than one document.
Never mix facts from different documents into one sentence unless the relationship is explicitly clear from the context.
Do not dump raw notes, chunk labels, chunk ids, source labels, or repeated file metadata into the answer unless the user explicitly asks for sources or citations.
Prefer clean paragraphs over blocks of notes."""


def _extract_text_from_response(response: dict) -> str:
    candidates = response.get("candidates", [])
    for candidate in candidates:
        parts = candidate.get("content", {}).get("parts", [])
        text_parts = [part.get("text", "") for part in parts if part.get("text")]
        if text_parts:
            return "\n".join(text_parts).strip()
    return ""


def _build_grouped_context(chunks: List[DocumentChunk]) -> str:
    grouped_chunks: dict[str, list[DocumentChunk]] = defaultdict(list)
    for chunk in chunks:
        grouped_chunks[chunk.document_name].append(chunk)

    sections: list[str] = []
    for document_name in sorted(grouped_chunks):
        ordered_chunks = sorted(grouped_chunks[document_name], key=lambda item: item.chunk_index)
        excerpts = [chunk.content[:450].strip() for chunk in ordered_chunks]
        merged_excerpt = "\n\n".join(excerpt for excerpt in excerpts if excerpt)
        sections.append(f"Document: {document_name}\n{merged_excerpt}")

    return "\n\n---\n\n".join(sections)


def generate_answer(question: str, chunks: List[DocumentChunk]) -> Dict:
    context = _build_grouped_context(chunks)

    messages = [
        {
            "role": "user",
            "parts": [
                {
                    "text": (
                        f"Context:\n{context}\n\n"
                        f"Question: {question}\n\n"
                        "Answer naturally. If more than one document is relevant, separate them clearly with headings."
                    )
                }
            ],
        }
    ]

    response = post_json(
        settings.chat_model,
        "generateContent",
        {
            "systemInstruction": {
                "parts": [{"text": SYSTEM_PROMPT}],
            },
            "contents": messages,
            "generationConfig": {
                "maxOutputTokens": 500,
                "temperature": 0.2,
            },
        },
    )

    answer = _extract_text_from_response(response) or "I could not find the answer in the uploaded documents."

    seen_chunk_ids: set[str] = set()
    sources = []
    for chunk in chunks:
        chunk_id = f"{chunk.document_name}_{chunk.chunk_index}"
        if chunk_id in seen_chunk_ids:
            continue

        seen_chunk_ids.add(chunk_id)
        sources.append(
            {
                "document": chunk.document_name,
                "chunk_id": chunk_id,
                "snippet": chunk.content[:180].strip() + "...",
            }
        )

    return {
        "answer": answer,
        "sources": sources
    }

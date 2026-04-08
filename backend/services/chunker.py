from config import settings
from typing import List

def chunk_text(text: str, document_name: str) -> List[dict]:
    chunks = []
    chunk_size = settings.chunk_size
    overlap = settings.chunk_overlap
    start = 0
    index = 0
    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end]
        chunks.append({
            "document_name": document_name,
            "chunk_index": index,
            "content": chunk
        })
        start = end - overlap
        index += 1
    return chunks
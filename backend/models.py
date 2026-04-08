from pydantic import BaseModel
from typing import List

class UploadResponse(BaseModel):
    filename: str
    status: str


class DeleteResponse(BaseModel):
    deleted: int
    status: str

class AskRequest(BaseModel):
    question: str

class Source(BaseModel):
    document: str
    chunk_id: str
    snippet: str

class AskResponse(BaseModel):
    answer: str
    sources: List[Source]

class Document(BaseModel):
    name: str
    status: str

import os
import re
import shutil
from typing import List

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from services.chunker import chunk_text
from services.embedder import embed_chunks
from services.file_parser import extract_text_from_file
from services.generator import generate_answer
from services.retriever import retrieve_relevant_chunks

from config import settings
from database import DocumentChunk, get_db
from models import AskRequest, AskResponse, DeleteResponse, Document, UploadResponse

app = FastAPI(title="Knowledge Base Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _cleanup_file(file_path: str) -> None:
    if os.path.exists(file_path):
        os.remove(file_path)


def _basic_conversation_reply(question: str) -> str | None:
    normalized = re.sub(r"\s+", " ", question.strip().lower())
    if not normalized:
        return None

    greetings = {"hi", "hello", "hey", "yo", "hiya", "good morning", "good afternoon", "good evening"}
    thanks = {"thanks", "thank you", "thx", "ty"}

    if normalized in greetings:
        return "Hi! Ask me anything about your uploaded documents, and I will do my best to help."
    if normalized in thanks:
        return "You're welcome. If you want, ask me another question about your documents."
    if normalized in {"who are you", "what can you do", "help"}:
        return "I can answer questions about the documents you uploaded and help you explore their contents."

    return None


@app.post("/upload", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename")

    extension = os.path.splitext(file.filename)[1].lower()
    if extension not in ['.pdf', '.docx', '.txt']:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    safe_filename = os.path.basename(file.filename)
    file_path = os.path.join(settings.uploads_dir, safe_filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        text = extract_text_from_file(file_path)
        if not text or not text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from file")

        chunks = chunk_text(text, safe_filename)
        if not chunks:
            raise HTTPException(status_code=400, detail="The document did not contain any usable text")

        embedded_chunks = embed_chunks(chunks)

        db.query(DocumentChunk).filter(DocumentChunk.document_name == safe_filename).delete(synchronize_session=False)
        for chunk in embedded_chunks:
            db_chunk = DocumentChunk(
                document_name=chunk['document_name'],
                chunk_index=chunk['chunk_index'],
                content=chunk['content'],
                embedding=chunk['embedding']
            )
            db.add(db_chunk)
        db.commit()

        return UploadResponse(filename=safe_filename, status="processed")
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=502, detail=f"Gemini request failed: {e}")
    finally:
        _cleanup_file(file_path)

@app.post("/ask", response_model=AskResponse)
async def ask_question(request: AskRequest, db: Session = Depends(get_db)):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    basic_reply = _basic_conversation_reply(request.question)
    if basic_reply is not None:
        return AskResponse(answer=basic_reply, sources=[])

    try:
        chunks = retrieve_relevant_chunks(request.question, db)
        if not chunks:
            return AskResponse(
                answer="No documents have been uploaded yet.",
                sources=[]
            )

        result = generate_answer(request.question, chunks)
        return AskResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gemini request failed: {e}")

@app.get("/documents", response_model=List[Document])
async def get_documents(db: Session = Depends(get_db)):
    rows = db.query(DocumentChunk.document_name).distinct().order_by(DocumentChunk.document_name).all()
    documents = [Document(name=row[0], status="processed") for row in rows]
    return documents


@app.delete("/documents", response_model=DeleteResponse)
async def delete_all_documents(db: Session = Depends(get_db)):
    deleted = db.query(DocumentChunk).delete(synchronize_session=False)
    db.commit()
    return DeleteResponse(deleted=deleted, status="deleted")


@app.delete("/documents/{document_name}", response_model=DeleteResponse)
async def delete_document(document_name: str, db: Session = Depends(get_db)):
    deleted = (
        db.query(DocumentChunk)
        .filter(DocumentChunk.document_name == document_name)
        .delete(synchronize_session=False)
    )
    db.commit()

    if deleted == 0:
        raise HTTPException(status_code=404, detail="Document not found")

    return DeleteResponse(deleted=deleted, status="deleted")

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

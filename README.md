# FAQBot Studio

A full-stack web application that allows users to upload documents (PDF, DOCX, TXT) and ask questions about them in a chat interface. The app answers only from the uploaded documents and shows source snippets.

## Tech Stack

- **Frontend**: Next.js 14 (App Router, TypeScript, Tailwind CSS)
- **Backend**: FastAPI (Python)
- **Database**: SQLite for metadata
- **AI**: Gemini API for embeddings and grounded answer generation

## Features

- Document upload with drag-and-drop support
- Text extraction from PDF, DOCX, and TXT files
- Document chunking with overlap
- Vector embeddings for semantic search
- Chat interface with grounded answers
- Source citation with snippets

## Setup

### Prerequisites

- Python 3.8+
- Node.js 18+
- Gemini API key

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the backend directory:
   ```bash
   cp ../.env.example .env
   ```
   Edit `backend/.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_CHAT_MODEL=gemini-2.5-flash
   GEMINI_EMBED_MODEL=gemini-embedding-001
   ```

5. Run the backend:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Optionally point the frontend at a different backend URL:
   ```bash
   export NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
   ```

4. Run the frontend:
   ```bash
   npm run dev
   ```

## Usage

1. Open http://localhost:3000 in your browser
2. Upload documents using the upload section
3. Click "Go to Chat" to start asking questions
4. The chatbot will answer based only on the uploaded documents

## API Endpoints

- `POST /upload` - Upload a document
- `POST /ask` - Ask a question
- `GET /documents` - Get list of uploaded documents
- `GET /health` - Health check

## Project Structure

```
.
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── models.py
│   ├── requirements.txt
│   └── services/
│       ├── file_parser.py
│       ├── chunker.py
│       ├── embedder.py
│       ├── retriever.py
│       └── generator.py
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── chat/
│   │   │   └── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── Upload.tsx
│   │   └── Chat.tsx
│   ├── types/
│   │   └── index.ts
│   └── package.json
├── uploads/
├── data/
├── .env.example
└── README.md
```

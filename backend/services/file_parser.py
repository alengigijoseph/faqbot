import os
from typing import Optional

from PyPDF2 import PdfReader
from docx import Document as DocxDocument


def extract_text_from_file(file_path: str) -> Optional[str]:
    ext = os.path.splitext(file_path)[1].lower()
    try:
        if ext == '.pdf':
            reader = PdfReader(file_path)
            text = ""
            for page in reader.pages:
                text += (page.extract_text() or "") + "\n"
            return text
        elif ext == '.docx':
            doc = DocxDocument(file_path)
            text = ""
            for para in doc.paragraphs:
                text += para.text + "\n"
            return text
        elif ext == '.txt':
            for encoding in ("utf-8", "utf-8-sig", "latin-1"):
                try:
                    with open(file_path, 'r', encoding=encoding) as f:
                        return f.read()
                except UnicodeDecodeError:
                    continue
            raise ValueError("Unsupported text encoding")
        else:
            return None
    except Exception as e:
        raise ValueError(f"Failed to extract text from {file_path}: {str(e)}")

export interface Document {
  name: string;
  status: string;
}

export interface Source {
  document: string;
  chunk_id: string;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  question: string;
  answer: string;
  sources: Source[];
}
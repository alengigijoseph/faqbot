'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import Chat from '../../components/Chat';
import { apiFetch } from '../../lib/api';
import { ChatMessage, Document } from '../../types';

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    void loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const docs = await apiFetch<Document[]>('/documents');
      setDocuments(docs);
    } catch (error) {
      console.error('Failed to load documents:', error);
    }
  };

  const handleSendMessage = async (question: string) => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const data = await apiFetch<{ answer: string; sources: ChatMessage['sources'] }>('/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
      });
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        question,
        answer: data.answer,
        sources: data.sources,
      };
      setMessages((prev) => [...prev, newMessage]);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to send message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center justify-between gap-4 rounded-[32px] border border-[var(--color-border)] bg-[rgba(255,251,245,0.78)] px-6 py-6 shadow-[0_24px_80px_rgba(61,41,18,0.12)] backdrop-blur sm:px-8">
          <div>
            <h1 className="text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl">Chat</h1>
            <p className="mt-1 text-sm text-[var(--color-muted)]">{documents.length}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/')}
              className="rounded-full border border-[var(--color-border)] bg-white/80 px-5 py-3 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-white"
            >
              Upload
            </button>
          </div>
        </header>

        <div className="h-[calc(100vh-13rem)] min-h-[640px]">
          <Chat
            messages={messages}
            onSendMessage={handleSendMessage}
            loading={loading}
            disabled={documents.length === 0}
            errorMessage={errorMessage}
          />
        </div>
      </div>
    </main>
  );
}

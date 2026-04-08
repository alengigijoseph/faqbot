'use client';

import { useEffect, useRef, useState } from 'react';

import { ChatMessage } from '../types';

interface ChatProps {
  messages: ChatMessage[];
  onSendMessage: (question: string) => Promise<void>;
  loading: boolean;
  disabled?: boolean;
  errorMessage?: string | null;
}

const suggestedQuestions = [
  'What are the main themes across these documents?',
  'Summarize the most important operational details.',
  'What dates, deadlines, or milestones are mentioned?',
];

export default function Chat({ messages, onSendMessage, loading, disabled = false, errorMessage }: ChatProps) {
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = listRef.current;
    if (!container) {
      return;
    }

    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || disabled) return;
    const question = input.trim();
    setInput('');
    await onSendMessage(question);
  };

  return (
    <div className="glass-panel flex h-full flex-col overflow-hidden rounded-[28px]">
      <div className="border-b border-[var(--color-border)] px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-[var(--color-ink)]">Chat</h2>
          <span className="text-sm text-[var(--color-muted)]">{messages.length}</span>
        </div>
      </div>

      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
        {messages.length === 0 && (
          <div className="soft-panel rounded-[24px] p-6 text-center">
            <p className="text-lg font-semibold text-[var(--color-ink)]">{disabled ? 'Upload documents first' : 'Ask anything'}</p>
            <div className="mt-5 space-y-2">
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => onSendMessage(q)}
                  disabled={disabled || loading}
                  className="block w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 text-left text-sm font-medium text-[var(--color-ink)] transition hover:-translate-y-0.5 hover:border-[rgba(15,118,110,0.35)] hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className="space-y-3">
            <div className="ml-auto max-w-3xl rounded-[24px] bg-[var(--color-accent)] px-5 py-4 text-white shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">You</p>
              <p className="mt-2 text-sm leading-7 sm:text-base">{msg.question}</p>
            </div>

            <div className="soft-panel max-w-4xl rounded-[24px] p-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--color-ink)] sm:text-base">{msg.answer}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="soft-panel max-w-xl rounded-[24px] p-5">
            <p className="text-sm text-[var(--color-muted)]">Thinking...</p>
          </div>
        )}
      </div>

      <div className="border-t border-[var(--color-border)] px-4 py-5 sm:px-6">
        {errorMessage && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={disabled ? 'Upload documents to unlock chat' : 'Ask a question about your documents...'}
            className="min-h-[56px] flex-1 rounded-full border border-[var(--color-border)] bg-white px-5 text-sm text-[var(--color-ink)] outline-none transition focus:border-[rgba(15,118,110,0.4)] focus:ring-4 focus:ring-[rgba(15,118,110,0.12)] disabled:cursor-not-allowed disabled:bg-[rgba(255,255,255,0.65)]"
            disabled={loading || disabled}
          />
          <button
            type="submit"
            disabled={loading || disabled || !input.trim()}
            className="rounded-full bg-[var(--color-highlight)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b45309] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

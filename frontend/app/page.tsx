'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import Upload from '../components/Upload';
import { apiFetch } from '../lib/api';
import { Document } from '../types';

export default function Home() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    void fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoadingDocuments(true);
    try {
      const docs = await apiFetch<Document[]>('/documents');
      setDocuments(docs);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoadingDocuments(false);
    }
  };

  const handleUpload = async (file: File) => {
    setUploadError(null);
    setUploadStatus(`Uploading ${file.name}...`);

    const formData = new FormData();
    formData.append('file', file);

    try {
      await apiFetch<{ filename: string; status: string }>('/upload', {
        method: 'POST',
        body: formData,
      });
      setUploadStatus(`${file.name} processed successfully.`);
      await fetchDocuments();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed';
      setUploadError(message);
      setUploadStatus(null);
      throw error;
    }
  };

  const handleDelete = async (documentName: string) => {
    setUploadError(null);
    setUploadStatus(`Deleting ${documentName}...`);

    try {
      await apiFetch<{ deleted: number; status: string }>(`/documents/${encodeURIComponent(documentName)}`, {
        method: 'DELETE',
      });
      setUploadStatus(`${documentName} deleted.`);
      await fetchDocuments();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Delete failed';
      setUploadError(message);
      setUploadStatus(null);
      throw error;
    }
  };

  const handleDeleteAll = async () => {
    setUploadError(null);
    setUploadStatus('Deleting all documents...');

    try {
      await apiFetch<{ deleted: number; status: string }>('/documents', {
        method: 'DELETE',
      });
      setUploadStatus('All documents deleted.');
      await fetchDocuments();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Delete failed';
      setUploadError(message);
      setUploadStatus(null);
      throw error;
    }
  };

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <section className="mb-8 flex items-center justify-between gap-4 rounded-[32px] border border-[var(--color-border)] bg-[rgba(255,251,245,0.78)] px-6 py-6 shadow-[0_24px_80px_rgba(61,41,18,0.12)] backdrop-blur sm:px-8">
          <h1 className="text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl">FAQBot</h1>
          <button
            onClick={() => router.push('/chat')}
            className="rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-accent-strong)]"
          >
            Chat
          </button>
        </section>

        <section className="glass-panel mb-8 rounded-[24px] px-6 py-4 sm:px-8">
          <p className="text-sm leading-7 text-[var(--color-muted)]">
            Upload one or more documents, open chat, and ask questions in plain language. The assistant replies using only the uploaded files.
          </p>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <Upload
            onUpload={handleUpload}
            onDelete={handleDelete}
            onDeleteAll={handleDeleteAll}
            documents={documents}
            statusMessage={uploadStatus}
            errorMessage={uploadError}
          />

          <div className="glass-panel flex items-center justify-center rounded-[28px] p-6 sm:p-8">
            <button
              onClick={() => router.push('/chat')}
              className="w-full rounded-full bg-[var(--color-highlight)] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#b45309]"
            >
              Open chat
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

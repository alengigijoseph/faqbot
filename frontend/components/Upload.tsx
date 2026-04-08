'use client';

import { useState } from 'react';

import { Document } from '../types';

interface UploadProps {
  onUpload: (file: File) => Promise<void>;
  onDelete: (documentName: string) => Promise<void>;
  onDeleteAll: () => Promise<void>;
  documents: Document[];
  statusMessage?: string | null;
  errorMessage?: string | null;
}

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

export default function Upload({ onUpload, onDelete, onDeleteAll, documents, statusMessage, errorMessage }: UploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingName, setDeletingName] = useState<string | null>(null);
  const [clearingAll, setClearingAll] = useState(false);

  const uploadFiles = async (files: File[]) => {
    const supportedFiles = files.filter(
      (file) => ACCEPTED_TYPES.includes(file.type) || /\.(pdf|docx|txt)$/i.test(file.name),
    );

    if (supportedFiles.length === 0) {
      return;
    }

    setUploading(true);
    try {
      for (const file of supportedFiles) {
        await onUpload(file);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    await uploadFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await uploadFiles(Array.from(e.target.files || []));
    e.target.value = '';
  };

  const handleDelete = async (documentName: string) => {
    setDeletingName(documentName);
    try {
      await onDelete(documentName);
    } finally {
      setDeletingName(null);
    }
  };

  const handleDeleteAll = async () => {
    setClearingAll(true);
    try {
      await onDeleteAll();
    } finally {
      setClearingAll(false);
    }
  };

  return (
    <section className="glass-panel rounded-[28px] p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold text-[var(--color-ink)]">Upload</h2>
        <div className="flex items-center gap-3">
          {documents.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteAll}
              disabled={clearingAll || uploading}
              className="text-sm font-medium text-red-700 transition hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {clearingAll ? 'Deleting...' : 'Clear all'}
            </button>
          )}
          <span className="text-sm text-[var(--color-muted)]">{documents.length}</span>
        </div>
      </div>

      <div
        className={`relative overflow-hidden rounded-[24px] border border-dashed p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-[var(--color-accent)] bg-[rgba(15,118,110,0.08)]'
            : 'border-[rgba(17,24,39,0.16)] bg-[rgba(255,255,255,0.82)]'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
      >
        <div className="pointer-events-none absolute inset-x-6 top-4 h-px bg-gradient-to-r from-transparent via-[rgba(15,118,110,0.35)] to-transparent" />
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-accent-soft)] text-2xl text-[var(--color-accent)]">
          +
        </div>
        <p className="text-lg font-semibold text-[var(--color-ink)]">
          Drag files here
        </p>
        <p className="mt-3 text-sm text-[var(--color-muted)]">
          PDF, DOCX, TXT
        </p>
        <input
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-accent-strong)]"
        >
          Select files
        </label>
        {uploading && <p className="mt-5 text-sm font-medium text-[var(--color-accent)]">Processing with Gemini embeddings...</p>}
        {!uploading && statusMessage && (
          <p className="mt-5 text-sm font-medium text-[var(--color-accent-strong)]">{statusMessage}</p>
        )}
        {!uploading && errorMessage && (
          <p className="mt-5 text-sm font-medium text-red-700">{errorMessage}</p>
        )}
      </div>

      <div className="mt-6 space-y-3">
        {documents.length === 0 ? (
          <div className="soft-panel rounded-2xl p-4 text-sm text-[var(--color-muted)]">
            No documents yet.
          </div>
        ) : (
          <ul className="space-y-3">
            {documents.map((doc) => (
              <li key={doc.name} className="soft-panel flex items-center justify-between rounded-2xl px-4 py-3">
                <div>
                  <p className="font-medium text-[var(--color-ink)]">{doc.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
                    {doc.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(doc.name)}
                    disabled={deletingName === doc.name || clearingAll || uploading}
                    className="text-sm font-medium text-red-700 transition hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingName === doc.name ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

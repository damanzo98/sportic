"use client";

import { ReactNode, useEffect } from 'react';

type ModalProps = {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ open, title, onClose, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[color:var(--surface)]/80 p-4">
      <div className="w-full max-w-2xl rounded-md bg-[color:var(--surface)] p-6 border border-[color:var(--border)]">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="text-lg font-medium text-[color:var(--text)]">{title}</h3>
          <button className="rounded-sm bg-transparent px-3 py-2 text-sm text-[color:var(--muted)] hover:text-[color:var(--text)]" onClick={onClose}>Chiudi</button>
        </div>
        {children}
      </div>
    </div>
  );
}

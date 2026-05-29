"use client";

import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  message?: string;
  error?: boolean;
};

export function Input({ label, message, error, className = '', ...props }: InputProps) {
  return (
    <label className="block text-sm text-[color:var(--text)]">
      {label && <span className="mb-2 block font-medium text-[color:var(--muted)]">{label}</span>}
      <input
        className={`w-full rounded-2xl border px-3 py-3 text-[color:var(--text)] bg-[color:var(--surface)] outline-none transition focus:border-[color:var(--accent)] ${error ? 'border-[color:var(--danger)]' : 'border-[color:var(--border)]'} ${className}`}
        {...props}
      />
      {message ? <p className={`mt-2 text-sm ${error ? 'text-[color:var(--danger)]' : 'text-[color:var(--muted)]'}`}>{message}</p> : null}
    </label>
  );
}

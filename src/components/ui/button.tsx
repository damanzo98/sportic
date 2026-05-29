"use client";

import type { ButtonHTMLAttributes } from 'react';

const variantClasses: Record<string, string> = {
  primary: 'bg-[color:var(--accent)] text-[color:var(--bg)] hover:bg-[color:var(--accent-soft)]',
  secondary: 'bg-[color:var(--surface-soft)] text-[color:var(--text)] border border-[color:var(--border)] hover:bg-[color:var(--surface)]',
  danger: 'bg-[color:var(--danger)] text-white hover:bg-[#f65d0f]',
  ghost: 'bg-transparent text-[color:var(--muted)] hover:text-[color:var(--text)]',
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variantClasses;
  size?: 'sm' | 'md' | 'lg';
};

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: ButtonProps) {
  const sizeClasses = size === 'sm' ? 'px-3 py-1.5 text-sm' : size === 'lg' ? 'px-4 py-3 text-sm' : 'px-4 py-2 text-sm';
  return (
    <button
      className={`inline-flex items-center justify-center rounded-2xl font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${sizeClasses} ${className}`}
      {...props}
    />
  );
}

"use client";

export default function Tooltip({ children, text }: { children: React.ReactNode; text: string }) {
  return (
    <span className="relative">
      <span className="peer">{children}</span>
      <span className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 mt-2 z-50 hidden w-64 rounded-md bg-slate-800/95 p-2 text-xs text-slate-200 peer-hover:block">
        {text}
      </span>
    </span>
  );
}

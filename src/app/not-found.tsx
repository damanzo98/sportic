import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[color:var(--bg)] text-[color:var(--text)] px-4 py-10">
      <div className="w-full max-w-lg rounded-md border border-[color:var(--border)] bg-[color:var(--surface)] p-10 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-[color:var(--muted)]">404</p>
        <h1 className="mt-4 text-4xl font-semibold text-[color:var(--text)]">Pagina non trovata</h1>
        <p className="mt-3 text-sm text-[color:var(--muted)]">Torna al cruscotto e continua a gestire la squadra.</p>
        <Link href="/" className="mt-8 inline-flex rounded-md border border-[color:var(--accent)] px-5 py-3 text-sm font-semibold text-[color:var(--accent)] transition hover:bg-[color:var(--surface)]">
          Vai al Login
        </Link>
      </div>
    </div>
  );
}

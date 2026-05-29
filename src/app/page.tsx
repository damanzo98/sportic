"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [username, setUsername] = useState("mister");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const token = window.localStorage.getItem("sportric_token");
      if (token) router.replace("/dashboard");
    } catch (e) {
      // Ignore errors during hydration
    }
  }, [router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Inserisci username e password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const j = await res.json();
      if (j.ok && j.token) {
        window.localStorage.setItem("sportric_token", j.token);
        router.push("/dashboard");
      } else {
        setError(j.error || "Login fallito. Controlla le credenziali.");
      }
    } catch (e) {
      setError("Errore di rete. Riprovare.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[color:var(--bg)] text-[color:var(--text)]">
      <div className="mx-auto grid min-h-screen max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:grid-cols-[1.3fr_1fr]">
        <section className="hidden rounded-[32px] border border-[color:var(--border)] bg-[color:var(--surface)]/80 p-10 shadow-[var(--shadow)] lg:flex flex-col justify-between">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-4 py-2 text-sm font-semibold text-[color:var(--accent)]">
              SPORTRIC
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold tracking-tight text-[color:var(--text)]">Login rapido e sicuro</h1>
              <p className="max-w-xl text-lg leading-8 text-[color:var(--muted-strong)]">
                Accedi con il tuo username per entrare immediatamente nel pannello squadra. Chiarezza, controllo e informazioni utili in un unico cruscotto.
              </p>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--muted)]">Accesso</p>
              <p className="mt-3 text-base font-semibold text-[color:var(--text)]">Usa lo username della tua squadra</p>
            </div>
            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--muted)]">Dashboard</p>
              <p className="mt-3 text-base font-semibold text-[color:var(--text)]">Visualizza subito i punti critici e il rendimento del team.</p>
            </div>
          </div>
        </section>

        <section className="rounded-[32px] border border-[color:var(--border)] bg-[color:var(--surface)] p-8 shadow-[var(--shadow)]">
          <div className="mb-10">
            <span className="inline-flex rounded-full bg-[color:var(--surface-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-[color:var(--accent)]">
              Accesso
            </span>
            <h2 className="mt-6 text-3xl font-semibold text-[color:var(--text)]">Bentornato</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[color:var(--muted)]">
              Inserisci il tuo username e la password per avviare la tua sessione nella piattaforma.
            </p>
          </div>

          {error ? (
            <div role="alert" className="mb-6 rounded-3xl border border-[color:var(--danger)] bg-[color:var(--error-bg)] px-4 py-3 text-sm text-[color:var(--danger)]">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="username" className="block text-sm font-medium text-[color:var(--text)]">
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="mariorossi"
                className="w-full rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-4 py-3 text-sm text-[color:var(--text)] placeholder:text-[color:var(--muted)] focus:border-[color:var(--accent)] focus:outline-none focus:ring-4 focus:ring-[rgba(34,211,238,0.12)]"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-[color:var(--text)]">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Inserisci la password"
                className="w-full rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-4 py-3 text-sm text-[color:var(--text)] placeholder:text-[color:var(--muted)] focus:border-[color:var(--accent)] focus:outline-none focus:ring-4 focus:ring-[rgba(34,211,238,0.12)]"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-3xl bg-[color:var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0ea5e9] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Accesso in corso..." : "Accedi"}
            </button>
          </form>

          <div className="mt-8 grid gap-3 text-sm text-[color:var(--muted)]">
            <a href="/register" className="inline-flex items-center justify-center rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-soft)] px-4 py-3 text-[color:var(--text)] hover:border-[color:var(--accent)] hover:text-[color:var(--text)]">
              Crea un nuovo account
            </a>
            <a href="/reset" className="inline-flex items-center justify-center rounded-3xl px-4 py-3 text-center text-[color:var(--accent)] transition hover:text-white">
              Hai dimenticato la password?
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}

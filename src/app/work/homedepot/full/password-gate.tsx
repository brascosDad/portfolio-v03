"use client";

import { useState } from "react";
import { verifyPassword } from "./actions";

export function PasswordGate() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await verifyPassword(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-10">
      <div className="w-full max-w-[400px]">
        <div className="flex justify-center mb-20">
          <div className="w-[48px] h-[48px] rounded-full bg-bg-secondary flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none" className="text-text-muted">
              <rect x="2" y="7" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <h1 className="text-h1 text-text-primary text-center">
          Full case study
        </h1>
        <p className="mt-10 text-body text-text-muted text-center">
          Enter the password to view the complete walkthrough.
        </p>

        <form onSubmit={handleSubmit} className="mt-20">
          <input
            type="password"
            name="password"
            placeholder="Password"
            required
            autoFocus
            className="w-full rounded-sm border border-border bg-white px-15 py-10 text-body text-text-primary placeholder:text-text-muted/50 focus:outline-none focus:border-text-secondary transition-colors"
          />

          {error && (
            <p className="mt-10 text-small text-accent-ink">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-15 w-full rounded-sm bg-accent-bold px-20 py-10 text-body font-bold text-white transition-colors hover:bg-accent-bold-hover disabled:opacity-60"
          >
            {loading ? "Checking..." : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}

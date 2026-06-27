"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import AuthBrandPanel from "@/components/shared/AuthBrandPanel";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setSent(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex flex-col lg:flex-row">
      <AuthBrandPanel variant="forgot" />

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {!sent ? (
            <>
              <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl mb-2">
                Reset your password
              </h1>
              <p className="text-[var(--color-shadow-navy)]/60 mb-8">
                Enter your email address and we&apos;ll send you a link to reset your password.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-lg border border-[var(--color-pale-mint)] bg-white text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] focus:border-transparent text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-lg bg-[var(--color-deep-teal)] text-white font-bold text-sm hover:bg-[var(--color-soft-teal)] transition-colors disabled:opacity-60"
                >
                  {loading ? "Sending…" : "Send reset link"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center mx-auto mb-6">
                <Mail className="w-8 h-8 text-[var(--color-deep-teal)]" />
              </div>
              <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-2xl mb-3">
                Check your email
              </h2>
              <p className="text-[var(--color-shadow-navy)]/70 mb-8">
                We&apos;ve sent a password reset link to <strong>{email}</strong>. Check your inbox
                and follow the instructions.
              </p>
            </div>
          )}

          <Link
            href="/auth/login"
            className="flex items-center gap-2 text-sm text-[var(--color-soft-teal)] hover:underline mt-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

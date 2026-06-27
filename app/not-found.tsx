"use client";

import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="text-8xl font-heading font-bold text-[var(--color-pale-mint)] mb-4">404</div>
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl mb-3">
          Page not found
        </h1>
        <p className="text-[var(--color-shadow-navy)]/70 mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--color-deep-teal)] text-white font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <button
            onClick={() => history.back()}
            className="flex items-center gap-2 px-6 py-3 rounded-lg border border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)] font-semibold hover:bg-[var(--color-pale-mint)]/40 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}

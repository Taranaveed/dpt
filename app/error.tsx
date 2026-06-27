"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import BrandLogo from "@/components/shared/BrandLogo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <BrandLogo size="lg" href={null} className="justify-center mb-8" />
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-[var(--color-error)]" />
        </div>
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-2xl mb-3">
          Something went wrong
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mb-8 text-sm">
          An unexpected error occurred. Please try refreshing the page.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try again
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)] text-sm font-semibold hover:bg-[var(--color-pale-mint)]/40 transition-colors"
          >
            <Home className="w-4 h-4" />
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, UserCheck, User2 } from "lucide-react";
import { signIn } from "next-auth/react";
import AuthBrandPanel from "@/components/shared/AuthBrandPanel";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") === "doctor" ? "DOCTOR" : "PATIENT";
  const callbackUrl = searchParams.get("callbackUrl");

  const [role, setRole] = useState<"PATIENT" | "DOCTOR">(defaultRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";
  const safeCallback =
    callbackUrl?.startsWith("/") && !callbackUrl.startsWith("/auth") ? callbackUrl : null;
  const destination =
    role === "DOCTOR"
      ? "/doctor/profile"
      : safeCallback ?? "/";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const normalizedEmail = email.toLowerCase().trim();

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: normalizedEmail,
          password,
          role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed. Please try again.");
        return;
      }

      const result = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      });

      if (result?.ok) {
        router.refresh();
        router.push(destination);
        return;
      }

      setError("Account created! Please sign in with your new credentials.");
      router.push(`/auth/login?email=${encodeURIComponent(normalizedEmail)}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex flex-col lg:flex-row">
      <AuthBrandPanel variant="register" />

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl mb-2">
            Create your account
          </h1>
          <p className="text-[var(--color-shadow-navy)]/60 mb-8">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-[var(--color-soft-teal)] hover:underline font-semibold">
              Sign in
            </Link>
          </p>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setRole("PATIENT")}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                role === "PATIENT"
                  ? "border-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/40 text-[var(--color-deep-teal)]"
                  : "border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)]/60 hover:border-[var(--color-soft-teal)]"
              }`}
            >
              <User2 className="w-4 h-4" />
              I&apos;m a Patient
            </button>
            <button
              type="button"
              onClick={() => setRole("DOCTOR")}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                role === "DOCTOR"
                  ? "border-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/40 text-[var(--color-deep-teal)]"
                  : "border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)]/60 hover:border-[var(--color-soft-teal)]"
              }`}
            >
              <UserCheck className="w-4 h-4" />
              I&apos;m a Doctor
            </button>
          </div>

          {role === "DOCTOR" && (
            <div className="mb-6 p-3 rounded-lg bg-[var(--color-pale-mint)]/50 border border-[var(--color-pale-mint)] text-xs text-[var(--color-deep-teal)]">
              After registration, you&apos;ll complete your professional profile and await admin
              verification before being listed.
            </div>
          )}

          {error && (
            <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {googleEnabled && role === "PATIENT" && (
            <>
              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: destination })}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg border-2 border-[var(--color-pale-mint)] bg-white hover:bg-[var(--color-pale-mint)]/30 transition-colors text-sm font-semibold text-[var(--color-shadow-navy)] mb-6"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </button>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[var(--color-pale-mint)]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-4 bg-[var(--color-cream)] text-xs text-[var(--color-shadow-navy)]/50 uppercase tracking-wider">
                    or with email
                  </span>
                </div>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Your full name"
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-pale-mint)] bg-white text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] focus:border-transparent transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-pale-mint)] bg-white text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] focus:border-transparent transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Min. 8 characters, letters & numbers"
                  className="w-full px-4 py-3 pr-12 rounded-lg border border-[var(--color-pale-mint)] bg-white text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] focus:border-transparent transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-shadow-navy)]/40 hover:text-[var(--color-soft-teal)]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
                Confirm password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Repeat your password"
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-pale-mint)] bg-white text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] focus:border-transparent transition-all text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-lg bg-[var(--color-deep-teal)] text-white font-bold text-sm hover:bg-[var(--color-soft-teal)] transition-colors disabled:opacity-60 shadow-[0_4px_16px_rgba(23,78,79,0.25)]"
            >
              {loading ? "Creating account…" : `Create ${role === "DOCTOR" ? "Doctor" : "Patient"} Account`}
            </button>

            <p className="text-center text-xs text-[var(--color-shadow-navy)]/50 leading-relaxed">
              By creating an account, you agree to our Terms of Service and Privacy Policy.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

function RegisterSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex items-center justify-center">
      <p className="text-[var(--color-shadow-navy)]/50 text-sm">Loading…</p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterSkeleton />}>
      <RegisterForm />
    </Suspense>
  );
}

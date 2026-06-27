"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import {
  Bell,
  Menu,
  X,
  ChevronDown,
  User,
  LogOut,
  Settings,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import BrandLogo from "@/components/shared/BrandLogo";

const publicNav = [
  { label: "Home", href: "/" },
  { label: "Find a Specialist", href: "/patient/consult" },
  { label: "Browse Library", href: "/patient/browse" },
  { label: "Home Physio", href: "/patient/physio-finder" },
  { label: "AI Chatbots", href: "/patient/chat", highlight: true },
];

export default function Header() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const role = session?.user?.role;
  const dashboardHref =
    role === "DOCTOR" ? "/doctor/dashboard" : role === "ADMIN" ? "/admin/dashboard" : "/patient/dashboard";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--color-pale-mint)] bg-white/95 backdrop-blur-sm shadow-[0_2px_12px_rgba(15,44,43,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <BrandLogo size="sm" href="/" />

        <nav className="hidden md:flex items-center gap-1">
          {publicNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
                item.highlight
                  ? "text-[var(--color-deep-teal)] bg-[var(--color-pale-mint)] hover:bg-[var(--color-pale-mint)]"
                  : "text-[var(--color-shadow-navy)] hover:text-[var(--color-deep-teal)] hover:bg-[var(--color-pale-mint)]/50"
              )}
            >
              {item.highlight && <Sparkles className="w-3.5 h-3.5 text-[var(--color-soft-teal)]" />}
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {session ? (
            <>
              <Link href={role === "DOCTOR" ? "/doctor/appointments" : "/patient/appointments"}>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[var(--color-error)]" />
                </Button>
              </Link>

              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-[var(--color-pale-mint)]/40 transition-colors"
                >
                  {session.user.image ? (
                    <img src={session.user.image} alt="" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center">
                      <User className="w-4 h-4 text-[var(--color-deep-teal)]" />
                    </div>
                  )}
                  <span className="hidden sm:block text-sm font-medium text-[var(--color-shadow-navy)] max-w-[120px] truncate">
                    {session.user.name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[var(--color-soft-teal)]" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-[0_8px_24px_rgba(15,44,43,0.12)] border border-[var(--color-pale-mint)] py-1 z-50">
                    <Link
                      href={dashboardHref}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--color-shadow-navy)] hover:bg-[var(--color-pale-mint)]/40"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Dashboard
                    </Link>
                    <Link
                      href={role === "DOCTOR" ? "/doctor/profile" : "/patient/dashboard"}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--color-shadow-navy)] hover:bg-[var(--color-pale-mint)]/40"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                    <hr className="my-1 border-[var(--color-pale-mint)]" />
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--color-error)] hover:bg-red-50 w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm" className="text-[var(--color-shadow-navy)]">
                  Sign in
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button
                  size="sm"
                  className="bg-[var(--color-deep-teal)] text-white hover:bg-[var(--color-soft-teal)] rounded-lg"
                >
                  Get started
                </Button>
              </Link>
            </>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--color-pale-mint)] bg-white px-4 py-4 space-y-2">
          {publicNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium",
                item.highlight
                  ? "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] font-semibold"
                  : "text-[var(--color-shadow-navy)] hover:bg-[var(--color-pale-mint)]/40"
              )}
              onClick={() => setMobileOpen(false)}
            >
              {item.highlight && <Sparkles className="w-4 h-4 text-[var(--color-soft-teal)]" />}
              {item.label}
            </Link>
          ))}
          {!session && (
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/auth/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full">
                  Sign in
                </Button>
              </Link>
              <Link href="/auth/register" onClick={() => setMobileOpen(false)}>
                <Button className="w-full bg-[var(--color-deep-teal)] text-white">
                  Get started
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

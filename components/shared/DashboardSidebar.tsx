"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  User,
  Calendar,
  CreditCard,
  BookOpen,
  Search,
  MapPin,
  Users,
  FileText,
  BarChart3,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import BrandLogo from "@/components/shared/BrandLogo";

const doctorNav = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/doctor/dashboard" },
  { icon: User, label: "My Profile", href: "/doctor/profile" },
  { icon: Calendar, label: "Appointments", href: "/doctor/appointments" },
  { icon: CreditCard, label: "Subscription", href: "/doctor/subscription" },
];

const patientNav = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/patient/dashboard" },
  { icon: FileText, label: "My Prescriptions", href: "/patient/prescriptions" },
  { icon: BookOpen, label: "Browse Library", href: "/patient/browse" },
  { icon: Search, label: "Find a Specialist", href: "/patient/consult" },
  { icon: Calendar, label: "My Appointments", href: "/patient/appointments" },
  { icon: MapPin, label: "Home Physio", href: "/patient/physio-finder" },
];

const adminNav = [
  { icon: BarChart3, label: "Analytics", href: "/admin/dashboard" },
  { icon: Users, label: "Doctor Approvals", href: "/admin/doctors" },
  { icon: FileText, label: "Protocols", href: "/admin/protocols" },
  { icon: Users, label: "All Users", href: "/admin/users" },
];

export default function DashboardSidebar({ role }: { role: "DOCTOR" | "PATIENT" | "ADMIN" }) {
  const pathname = usePathname();
  const nav = role === "DOCTOR" ? doctorNav : role === "ADMIN" ? adminNav : patientNav;

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col bg-white border-r border-[var(--color-pale-mint)] min-h-screen">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-[var(--color-pale-mint)]">
        <BrandLogo size="sm" href="/" />
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150",
                active
                  ? "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)]"
                  : "text-[var(--color-shadow-navy)]/70 hover:bg-[var(--color-pale-mint)]/50 hover:text-[var(--color-deep-teal)]"
              )}
            >
              <Icon className={cn("w-4 h-4 shrink-0", active ? "text-[var(--color-deep-teal)]" : "")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="p-4 border-t border-[var(--color-pale-mint)]">
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--color-shadow-navy)]/60 hover:bg-red-50 hover:text-[var(--color-error)] w-full transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

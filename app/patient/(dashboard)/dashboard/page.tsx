import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  BookOpen,
  MapPin,
  Search,
  ArrowRight,
  Stethoscope,
} from "lucide-react";

export default async function PatientDashboard() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const upcomingAppointments = await db.appointment.findMany({
    where: {
      patientId: session.user.id,
      status: { in: ["PENDING", "CONFIRMED"] },
      startTime: { gte: new Date() },
    },
    include: { doctor: { include: { user: true } } },
    orderBy: { startTime: "asc" },
    take: 3,
  });

  const firstName = session.user.name?.split(" ")[0];

  const quickActions = [
    {
      icon: BookOpen,
      label: "Browse Library",
      description: "Free evidence-based protocols",
      href: "/patient/browse",
      color: "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)]",
    },
    {
      icon: Search,
      label: "Find a Specialist",
      description: "Book an online consultation",
      href: "/patient/consult",
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: MapPin,
      label: "Home Physio Finder",
      description: "Get care at your home",
      href: "/patient/physio-finder",
      color: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl">
          Hello, {firstName}! 👋
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mt-1">
          Your recovery journey continues. Here&apos;s a quick overview.
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-start gap-4 p-5 rounded-xl bg-white border border-[var(--color-pale-mint)] hover:shadow-[0_4px_20px_rgba(15,44,43,0.1)] hover:border-[var(--color-soft-teal)] transition-all"
            >
              <div className={`w-11 h-11 rounded-xl ${action.color} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-heading font-bold text-[var(--color-deep-teal)] text-sm mb-0.5">
                  {action.label}
                </div>
                <div className="text-xs text-[var(--color-shadow-navy)]/60">{action.description}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--color-shadow-navy)]/30 ml-auto mt-1 group-hover:text-[var(--color-soft-teal)] transition-colors" />
            </Link>
          );
        })}
      </div>

      {/* Upcoming appointments */}
      <div className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-6 shadow-[0_2px_12px_rgba(15,44,43,0.04)] mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg">
            Upcoming Appointments
          </h2>
          <Link
            href="/patient/appointments"
            className="flex items-center gap-1.5 text-sm text-[var(--color-soft-teal)] hover:underline font-semibold"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingAppointments.length > 0 ? (
          <div className="space-y-3">
            {upcomingAppointments.map((appt: typeof upcomingAppointments[0]) => (
              <div
                key={appt.id}
                className="flex items-center justify-between p-4 rounded-lg bg-[var(--color-cream)] border border-[var(--color-pale-mint)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center">
                    <Stethoscope className="w-5 h-5 text-[var(--color-deep-teal)]" />
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--color-shadow-navy)] text-sm">
                      {appt.doctor.user.name}
                    </div>
                    <div className="text-xs text-[var(--color-shadow-navy)]/50">
                      {new Date(appt.startTime).toLocaleDateString("en-PK", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      appt.type === "ONLINE"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)]"
                    }`}
                  >
                    {appt.type === "ONLINE" ? "Online" : "Home Visit"}
                  </span>
                  {appt.type === "ONLINE" && appt.roomUrl && (
                    <a
                      href={appt.roomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-xs font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
                    >
                      Join call
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <Calendar className="w-10 h-10 mx-auto mb-3 text-[var(--color-shadow-navy)]/20" />
            <p className="text-sm text-[var(--color-shadow-navy)]/50 mb-4">No upcoming appointments</p>
            <Link
              href="/patient/consult"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
            >
              <Search className="w-4 h-4" />
              Book a consultation
            </Link>
          </div>
        )}
      </div>

      {/* Specialties explore */}
      <div>
        <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-4">
          Explore our Library
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Neurology", slug: "neuro", emoji: "🧠" },
            { label: "Musculoskeletal", slug: "msk", emoji: "🦴" },
            { label: "Gynaecological", slug: "gynaec", emoji: "💚" },
            { label: "Paediatric", slug: "paeds", emoji: "👶" },
          ].map((spec) => (
            <Link
              key={spec.slug}
              href={`/patient/browse/${spec.slug}`}
              className="p-4 rounded-xl bg-white border border-[var(--color-pale-mint)] hover:shadow-[0_4px_16px_rgba(15,44,43,0.08)] hover:border-[var(--color-soft-teal)] transition-all text-center group"
            >
              <div className="text-2xl mb-2">{spec.emoji}</div>
              <div className="text-xs font-semibold text-[var(--color-deep-teal)] group-hover:text-[var(--color-soft-teal)]">
                {spec.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

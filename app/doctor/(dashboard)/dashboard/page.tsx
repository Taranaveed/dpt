import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Users,
  CreditCard,
  Clock,
  Plus,
  ArrowRight,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { getVerificationStatus } from "@/lib/doctor-profile";

export default async function DoctorDashboard() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      doctorProfile: {
        include: {
          appointments: {
            where: {
              status: { in: ["PENDING", "CONFIRMED"] },
              startTime: { gte: new Date() },
            },
            include: { patient: true },
            orderBy: { startTime: "asc" },
            take: 5,
          },
        },
      },
    },
  });

  const profile = user?.doctorProfile;
  const verificationStatus = getVerificationStatus(profile ?? null);

  const now = new Date();
  const upcomingCount = profile?.appointments?.length ?? 0;

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const completedThisMonth = profile
    ? await db.appointment.count({
        where: {
          doctorId: profile.id,
          status: "COMPLETED",
          startTime: { gte: thisMonthStart },
        },
      })
    : 0;

  const profileStatusLabel =
    verificationStatus === "verified"
      ? "Verified"
      : verificationStatus === "pending"
        ? "Pending"
        : verificationStatus === "rejected"
          ? "Rejected"
          : "Incomplete";

  const stats = [
    {
      icon: Calendar,
      label: "Upcoming Appointments",
      value: upcomingCount.toString(),
      sub: "Scheduled ahead",
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: Users,
      label: "Patients This Month",
      value: completedThisMonth.toString(),
      sub: "Completed sessions",
      color: "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)]",
    },
    {
      icon: CreditCard,
      label: "Subscription",
      value: profile?.subscriptionPlan ?? "None",
      sub: profile?.subscriptionStatus === "active" ? "Active" : "Not subscribed",
      color: "bg-green-50 text-green-600",
    },
    {
      icon: Clock,
      label: "Profile Status",
      value: profileStatusLabel,
      sub:
        verificationStatus === "verified"
          ? "Listed on platform"
          : verificationStatus === "pending"
            ? "Awaiting review"
            : verificationStatus === "rejected"
              ? "Action required"
              : "Submit profile",
      color:
        verificationStatus === "verified"
          ? "bg-green-50 text-green-600"
          : verificationStatus === "rejected"
            ? "bg-red-50 text-red-600"
            : "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl">
          Welcome back, {session.user.name?.split(" ")[0]}
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mt-1">
          Here&apos;s what&apos;s happening with your practice today.
        </p>
      </div>

      {verificationStatus === "none" && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-[var(--color-pale-mint)]/60 border border-[var(--color-pale-mint)]">
          <AlertCircle className="w-5 h-5 text-[var(--color-deep-teal)] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-[var(--color-deep-teal)] text-sm">
              Step 1: Complete your professional profile
            </p>
            <p className="text-[var(--color-shadow-navy)]/70 text-sm mt-0.5">
              Add your license, specialties, fees, and availability, then submit for admin review.
            </p>
            <Link
              href="/doctor/profile"
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[var(--color-deep-teal)] hover:underline"
            >
              <Plus className="w-4 h-4" />
              Set up profile
            </Link>
          </div>
        </div>
      )}

      {verificationStatus === "pending" && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
          <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800 text-sm">Profile under review</p>
            <p className="text-amber-700 text-sm mt-0.5">
              An admin is verifying your credentials. You&apos;ll be listed on Find a Specialist once
              approved.
            </p>
          </div>
        </div>
      )}

      {verificationStatus === "rejected" && profile?.rejectionReason && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
          <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-800 text-sm">Profile needs updates</p>
            <p className="text-red-700 text-sm mt-0.5">{profile.rejectionReason}</p>
            <Link
              href="/doctor/profile"
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-red-800 hover:underline"
            >
              Update & resubmit profile
            </Link>
          </div>
        </div>
      )}

      {verificationStatus === "verified" && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
          <CheckCircle className="w-5 h-5 text-[var(--color-success)] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-green-800 text-sm">You&apos;re live on the platform</p>
            <p className="text-green-700 text-sm mt-0.5">
              Patients can find and book you on Find a Specialist.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-5 shadow-[0_2px_12px_rgba(15,44,43,0.04)]"
            >
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="font-heading font-bold text-2xl text-[var(--color-deep-teal)] mb-0.5">
                {stat.value}
              </div>
              <div className="text-xs text-[var(--color-shadow-navy)]/50 font-semibold uppercase tracking-wider">
                {stat.label}
              </div>
              <div className="text-xs text-[var(--color-shadow-navy)]/40 mt-0.5">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-6 shadow-[0_2px_12px_rgba(15,44,43,0.04)] mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg">
            Upcoming Appointments
          </h2>
          <Link
            href="/doctor/appointments"
            className="flex items-center gap-1.5 text-sm text-[var(--color-soft-teal)] hover:underline font-semibold"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {profile?.appointments && profile.appointments.length > 0 ? (
          <div className="space-y-3">
            {profile.appointments.map((appt) => (
              <div
                key={appt.id}
                className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-cream)] border border-[var(--color-pale-mint)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center font-heading font-bold text-[var(--color-deep-teal)] text-sm">
                    {appt.patient.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--color-shadow-navy)] text-sm">
                      {appt.patient.name}
                    </div>
                    <div className="text-xs text-[var(--color-shadow-navy)]/50">
                      {new Date(appt.startTime).toLocaleDateString("en-PK", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    appt.type === "ONLINE"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)]"
                  }`}
                >
                  {appt.type === "ONLINE" ? "Online" : "Home Visit"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-[var(--color-shadow-navy)]/50">
            <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No upcoming appointments</p>
            {verificationStatus !== "verified" && (
              <Link
                href="/doctor/profile"
                className="mt-3 inline-flex items-center gap-1.5 text-sm text-[var(--color-soft-teal)] hover:underline font-semibold"
              >
                Complete verification to start receiving bookings
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Manage profile", href: "/doctor/profile", icon: Plus },
          { label: "View appointments", href: "/doctor/appointments", icon: Calendar },
          { label: "Manage subscription", href: "/doctor/subscription", icon: CreditCard },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="flex items-center gap-3 p-4 rounded-xl bg-white border border-[var(--color-pale-mint)] hover:shadow-[0_4px_16px_rgba(15,44,43,0.08)] hover:border-[var(--color-soft-teal)] transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-[var(--color-pale-mint)] flex items-center justify-center group-hover:bg-[var(--color-soft-teal)] transition-colors">
                <Icon className="w-4 h-4 text-[var(--color-deep-teal)] group-hover:text-white" />
              </div>
              <span className="font-semibold text-sm text-[var(--color-shadow-navy)]">{action.label}</span>
              <ArrowRight className="w-4 h-4 text-[var(--color-shadow-navy)]/40 ml-auto" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

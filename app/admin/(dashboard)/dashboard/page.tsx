import { db } from "@/lib/db";
import Link from "next/link";
import { Users, UserCheck, Calendar, TrendingUp, AlertCircle, ArrowRight } from "lucide-react";

export default async function AdminDashboard() {
  const [totalUsers, totalDoctors, pendingDoctors, totalAppointments, completedAppointments] =
    await Promise.all([
      db.user.count(),
      db.doctorProfile.count(),
      db.doctorProfile.count({ where: { isPending: true, isVerified: false } }),
      db.appointment.count(),
      db.appointment.count({ where: { status: "COMPLETED" } }),
    ]);

  const recentDoctors = await db.doctorProfile.findMany({
    where: { isPending: true, isVerified: false },
    include: { user: true },
    orderBy: { id: "desc" },
    take: 5,
  });

  const stats = [
    { icon: Users, label: "Total Users", value: totalUsers, sub: "Registered accounts", color: "bg-blue-50 text-blue-600" },
    { icon: UserCheck, label: "Doctors Listed", value: totalDoctors, sub: "Verified practitioners", color: "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)]" },
    { icon: AlertCircle, label: "Pending Approvals", value: pendingDoctors, sub: "Awaiting review", color: "bg-amber-50 text-amber-600" },
    { icon: Calendar, label: "Total Consultations", value: completedAppointments, sub: `of ${totalAppointments} total`, color: "bg-green-50 text-green-600" },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl">
          Admin Dashboard
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mt-1">
          Platform overview and management tools.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-5 shadow-[0_2px_12px_rgba(15,44,43,0.04)]">
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="font-heading font-bold text-3xl text-[var(--color-deep-teal)] mb-0.5">
                {stat.value}
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-shadow-navy)]/50">
                {stat.label}
              </div>
              <div className="text-xs text-[var(--color-shadow-navy)]/40 mt-0.5">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Pending approvals */}
      {pendingDoctors > 0 && (
        <div className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-6 mb-6 shadow-[0_2px_12px_rgba(15,44,43,0.04)]">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Pending Doctor Approvals
            </h2>
            <Link
              href="/admin/doctors"
              className="flex items-center gap-1.5 text-sm text-[var(--color-soft-teal)] hover:underline font-semibold"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentDoctors.map((doc: typeof recentDoctors[0]) => (
              <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-cream)] border border-[var(--color-pale-mint)]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center font-heading font-bold text-[var(--color-deep-teal)] text-sm">
                    {doc.user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--color-shadow-navy)] text-sm">{doc.user.name}</div>
                    <div className="text-xs text-[var(--color-shadow-navy)]/50">{doc.user.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex flex-wrap gap-1">
                    {doc.specialties.slice(0, 2).map((s: string) => (
                      <span key={s} className="px-2 py-0.5 rounded-full bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs">
                        {s}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/admin/doctors?review=${doc.id}`}
                    className="px-3 py-1.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-xs font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Doctor Approvals", href: "/admin/doctors", icon: UserCheck, desc: `${pendingDoctors} pending` },
          { label: "Manage Protocols", href: "/admin/protocols", icon: TrendingUp, desc: "Add / edit content" },
          { label: "All Users", href: "/admin/users", icon: Users, desc: `${totalUsers} total` },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="flex items-center gap-3 p-5 rounded-xl bg-white border border-[var(--color-pale-mint)] hover:shadow-[0_4px_16px_rgba(15,44,43,0.08)] hover:border-[var(--color-soft-teal)] transition-all group"
            >
              <div className="w-10 h-10 rounded-lg bg-[var(--color-pale-mint)] flex items-center justify-center group-hover:bg-[var(--color-soft-teal)] transition-colors">
                <Icon className="w-5 h-5 text-[var(--color-deep-teal)] group-hover:text-white" />
              </div>
              <div>
                <div className="font-semibold text-sm text-[var(--color-shadow-navy)]">{action.label}</div>
                <div className="text-xs text-[var(--color-shadow-navy)]/50">{action.desc}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--color-shadow-navy)]/40 ml-auto" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

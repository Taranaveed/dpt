"use client";

import { useState } from "react";
import { Calendar, Video, Home, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";

type Appointment = {
  id: string;
  otherPartyName: string;
  type: string;
  status: string;
  startTime: string;
  endTime: string;
  roomUrl: string | null;
  notes: string | null;
};

const STATUS_CONFIG = {
  PENDING: { label: "Pending", icon: Clock, color: "bg-amber-50 text-amber-700 border-amber-200" },
  CONFIRMED: { label: "Confirmed", icon: CheckCircle, color: "bg-blue-50 text-blue-700 border-blue-200" },
  COMPLETED: { label: "Completed", icon: CheckCircle, color: "bg-green-50 text-green-700 border-green-200" },
  CANCELLED: { label: "Cancelled", icon: XCircle, color: "bg-red-50 text-red-700 border-red-200" },
};

const TABS = ["All", "Upcoming", "Past", "Cancelled"] as const;

export default function AppointmentsList({
  appointments,
}: {
  appointments: Appointment[];
  role?: "doctor" | "patient";
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const now = new Date();

  const filtered = appointments.filter((a) => {
    if (tab === "Upcoming") return new Date(a.startTime) >= now && a.status !== "CANCELLED";
    if (tab === "Past") return new Date(a.startTime) < now && a.status !== "CANCELLED";
    if (tab === "Cancelled") return a.status === "CANCELLED";
    return true;
  });

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-[var(--color-pale-mint)]/40 rounded-xl p-1 w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              tab === t
                ? "bg-white text-[var(--color-deep-teal)] shadow-sm"
                : "text-[var(--color-shadow-navy)]/60 hover:text-[var(--color-deep-teal)]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-[var(--color-shadow-navy)]/20" />
          <p className="text-[var(--color-shadow-navy)]/50">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((appt) => {
            const statusConfig = STATUS_CONFIG[appt.status as keyof typeof STATUS_CONFIG];
            const StatusIcon = statusConfig?.icon ?? AlertCircle;
            const isPast = new Date(appt.startTime) < now;

            return (
              <div
                key={appt.id}
                className={`bg-white rounded-xl border border-[var(--color-pale-mint)] p-5 hover:shadow-[0_2px_12px_rgba(15,44,43,0.06)] transition-shadow ${
                  isPast ? "opacity-75" : ""
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      appt.type === "ONLINE" ? "bg-blue-100 text-blue-600" : "bg-green-100 text-green-600"
                    }`}>
                      {appt.type === "ONLINE" ? <Video className="w-5 h-5" /> : <Home className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-heading font-bold text-[var(--color-deep-teal)]">
                        {appt.otherPartyName}
                      </div>
                      <div className="text-sm text-[var(--color-shadow-navy)]/60 mt-0.5">
                        {new Date(appt.startTime).toLocaleDateString("en-PK", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}{" "}
                        ·{" "}
                        {new Date(appt.startTime).toLocaleTimeString("en-PK", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        —{" "}
                        {new Date(appt.endTime).toLocaleTimeString("en-PK", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${statusConfig?.color}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {statusConfig?.label}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      appt.type === "ONLINE"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {appt.type === "ONLINE" ? "Online" : "Home Visit"}
                    </span>
                    {appt.type === "ONLINE" && appt.roomUrl && !isPast && appt.status === "CONFIRMED" && (
                      <a
                        href={appt.roomUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-xs font-bold hover:bg-[var(--color-soft-teal)] transition-colors"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Join call
                      </a>
                    )}
                  </div>
                </div>

                {appt.notes && (
                  <div className="mt-4 p-3 rounded-lg bg-[var(--color-cream)] border border-[var(--color-pale-mint)]">
                    <p className="text-xs font-semibold text-[var(--color-shadow-navy)]/60 uppercase tracking-wider mb-1">
                      Session Notes
                    </p>
                    <p className="text-sm text-[var(--color-shadow-navy)]/80">{appt.notes}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

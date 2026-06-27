"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, ChevronDown, ChevronUp, BadgeCheck, AlertCircle } from "lucide-react";

type PendingDoctor = {
  id: string;
  name: string;
  email: string;
  licenseNumber: string;
  specialties: string[];
  languages: string[];
  yearsExp: number;
  bio: string;
  city: string | null;
  country: string | null;
  consultFee: number;
  currency: string;
  homeVisits: boolean;
  slotCount: number;
};

type VerifiedDoctor = {
  id: string;
  name: string;
  email: string;
  specialties: string[];
  rating: number | null;
  totalReviews: number;
};

export default function AdminDoctorsClient({
  pendingDoctors,
  verifiedDoctors,
}: {
  pendingDoctors: PendingDoctor[];
  verifiedDoctors: VerifiedDoctor[];
}) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"pending" | "verified">("pending");

  async function handleApprove(id: string) {
    setLoading(id);
    setError(null);

    const res = await fetch(`/api/admin/doctors/${id}/approve`, { method: "POST" });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error ?? "Failed to approve doctor");
    } else {
      router.refresh();
    }

    setLoading(null);
  }

  async function handleReject(id: string) {
    setLoading(id);
    setError(null);

    const res = await fetch(`/api/admin/doctors/${id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: rejectionReasons[id] ?? "" }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error ?? "Failed to reject doctor");
    } else {
      setRejectionReasons((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      router.refresh();
    }

    setLoading(null);
  }

  return (
    <div>
      {error && (
        <div className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <div className="flex gap-1 mb-6 bg-[var(--color-pale-mint)]/40 rounded-xl p-1 w-fit">
        {(["pending", "verified"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors capitalize ${
              activeTab === tab
                ? "bg-white text-[var(--color-deep-teal)] shadow-sm"
                : "text-[var(--color-shadow-navy)]/60 hover:text-[var(--color-deep-teal)]"
            }`}
          >
            {tab} ({tab === "pending" ? pendingDoctors.length : verifiedDoctors.length})
          </button>
        ))}
      </div>

      {activeTab === "pending" && (
        <>
          {pendingDoctors.length === 0 ? (
            <div className="text-center py-16 text-[var(--color-shadow-navy)]/50">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 text-[var(--color-success)] opacity-50" />
              <p>No pending applications — all caught up!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white rounded-xl border border-[var(--color-pale-mint)] overflow-hidden shadow-[0_2px_12px_rgba(15,44,43,0.04)]"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center font-heading font-bold text-[var(--color-deep-teal)] text-lg">
                        {doc.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-heading font-bold text-[var(--color-deep-teal)]">{doc.name}</div>
                        <div className="text-sm text-[var(--color-shadow-navy)]/60">{doc.email}</div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {doc.specialties.map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded-full bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs font-semibold"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => setExpanded(expanded === doc.id ? null : doc.id)}
                        className="px-3 py-1.5 rounded-lg border border-[var(--color-pale-mint)] text-sm text-[var(--color-shadow-navy)] hover:bg-[var(--color-pale-mint)]/40 flex items-center gap-1"
                      >
                        Details{" "}
                        {expanded === doc.id ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleApprove(doc.id)}
                        disabled={loading === doc.id}
                        className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--color-success)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(doc.id)}
                        disabled={loading === doc.id}
                        className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--color-error)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>

                  {expanded === doc.id && (
                    <div className="border-t border-[var(--color-pale-mint)] px-5 py-4 bg-[var(--color-cream)] space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-semibold text-[var(--color-shadow-navy)]/60 uppercase text-xs tracking-wider">
                            License #
                          </span>
                          <p className="mt-0.5 text-[var(--color-shadow-navy)]">{doc.licenseNumber}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-[var(--color-shadow-navy)]/60 uppercase text-xs tracking-wider">
                            Experience
                          </span>
                          <p className="mt-0.5 text-[var(--color-shadow-navy)]">{doc.yearsExp} years</p>
                        </div>
                        <div>
                          <span className="font-semibold text-[var(--color-shadow-navy)]/60 uppercase text-xs tracking-wider">
                            Fee
                          </span>
                          <p className="mt-0.5 text-[var(--color-shadow-navy)]">
                            {doc.currency} {doc.consultFee}
                          </p>
                        </div>
                        <div>
                          <span className="font-semibold text-[var(--color-shadow-navy)]/60 uppercase text-xs tracking-wider">
                            Availability
                          </span>
                          <p className="mt-0.5 text-[var(--color-shadow-navy)]">
                            {doc.slotCount} weekly slot{doc.slotCount !== 1 ? "s" : ""}
                          </p>
                        </div>
                        <div>
                          <span className="font-semibold text-[var(--color-shadow-navy)]/60 uppercase text-xs tracking-wider">
                            Location
                          </span>
                          <p className="mt-0.5 text-[var(--color-shadow-navy)]">
                            {[doc.city, doc.country].filter(Boolean).join(", ") || "—"}
                          </p>
                        </div>
                        <div>
                          <span className="font-semibold text-[var(--color-shadow-navy)]/60 uppercase text-xs tracking-wider">
                            Languages
                          </span>
                          <p className="mt-0.5 text-[var(--color-shadow-navy)]">{doc.languages.join(", ")}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-[var(--color-shadow-navy)]/60 uppercase text-xs tracking-wider">
                            Home visits
                          </span>
                          <p className="mt-0.5 text-[var(--color-shadow-navy)]">
                            {doc.homeVisits ? "Yes" : "No"}
                          </p>
                        </div>
                      </div>
                      <div>
                        <span className="font-semibold text-[var(--color-shadow-navy)]/60 uppercase text-xs tracking-wider">
                          Bio
                        </span>
                        <p className="mt-0.5 text-sm text-[var(--color-shadow-navy)]/80 leading-relaxed">{doc.bio}</p>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-shadow-navy)]/60 mb-1.5">
                          Rejection reason (optional)
                        </label>
                        <input
                          type="text"
                          value={rejectionReasons[doc.id] ?? ""}
                          onChange={(e) =>
                            setRejectionReasons((prev) => ({ ...prev, [doc.id]: e.target.value }))
                          }
                          placeholder="e.g. License number could not be verified"
                          className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === "verified" && (
        <div className="space-y-3">
          {verifiedDoctors.length === 0 ? (
            <div className="text-center py-16 text-[var(--color-shadow-navy)]/50">
              <p>No verified doctors yet.</p>
            </div>
          ) : (
            verifiedDoctors.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-5 bg-white rounded-xl border border-[var(--color-pale-mint)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center font-heading font-bold text-[var(--color-deep-teal)]">
                    {doc.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--color-shadow-navy)]">
                      {doc.name}
                      <BadgeCheck className="w-4 h-4 text-[var(--color-success)]" />
                    </div>
                    <div className="text-xs text-[var(--color-shadow-navy)]/50">{doc.email}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {doc.specialties.slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-full bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Video, Home, AlertCircle, Calendar, Loader2 } from "lucide-react";
import { formatCurrency, type BookableSlot } from "@/lib/availability";

export default function BookingClient({
  doctorId,
  doctorName,
  consultFee,
  currency,
  homeVisits,
  homeVisitFee,
}: {
  doctorId: string;
  doctorName: string;
  consultFee: number;
  currency: string;
  homeVisits: boolean;
  homeVisitFee: number | null;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [appointmentType, setAppointmentType] = useState<"ONLINE" | "HOME_VISIT">("ONLINE");
  const [slots, setSlots] = useState<BookableSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<BookableSlot | null>(null);
  const [notes, setNotes] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [error, setError] = useState("");

  const fee = appointmentType === "HOME_VISIT" ? (homeVisitFee ?? consultFee) : consultFee;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingSlots(true);
      try {
        const res = await fetch(`/api/doctors/${doctorId}/availability?days=14`);
        if (!res.ok) throw new Error("Failed to load slots");
        const data = await res.json();
        if (!cancelled) {
          setSlots(data.slots ?? []);
          if (data.slots?.length > 0) {
            setSelectedDate(data.slots[0].startTime.slice(0, 10));
          }
        }
      } catch {
        if (!cancelled) setError("Could not load availability. Please refresh.");
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [doctorId]);

  const dates = Array.from(new Set(slots.map((s) => s.startTime.slice(0, 10))));
  const timesForDate = selectedDate
    ? slots.filter((s) => s.startTime.startsWith(selectedDate))
    : [];

  async function handleBook() {
    if (!session) {
      router.push("/auth/login?callbackUrl=/patient/consult/" + doctorId);
      return;
    }

    if (!selectedSlot) {
      setError("Please select a date and time");
      return;
    }

    if (appointmentType === "HOME_VISIT" && !address.trim()) {
      setError("Please enter your address for the home visit");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          startTime: selectedSlot.startTime,
          endTime: selectedSlot.endTime,
          type: appointmentType,
          notes,
          address: appointmentType === "HOME_VISIT" ? address : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Booking failed. Please try again.");
      } else if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        router.push("/patient/appointments?booked=true");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--color-pale-mint)] p-6 shadow-[0_4px_20px_rgba(15,44,43,0.08)]">
      <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-1">
        Book a Consultation
      </h2>
      <p className="text-sm text-[var(--color-shadow-navy)]/60 mb-5">with {doctorName}</p>

      {/* Appointment type */}
      <div className="grid grid-cols-2 gap-2 mb-5">
        <button
          type="button"
          onClick={() => setAppointmentType("ONLINE")}
          className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition-all ${
            appointmentType === "ONLINE"
              ? "border-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/40 text-[var(--color-deep-teal)]"
              : "border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)]/60"
          }`}
        >
          <Video className="w-4 h-4" />
          Online
        </button>
        {homeVisits && (
          <button
            type="button"
            onClick={() => setAppointmentType("HOME_VISIT")}
            className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition-all ${
              appointmentType === "HOME_VISIT"
                ? "border-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/40 text-[var(--color-deep-teal)]"
                : "border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)]/60"
            }`}
          >
            <Home className="w-4 h-4" />
            Home Visit
          </button>
        )}
      </div>

      {/* Fee */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-cream)] mb-5">
        <span className="text-sm text-[var(--color-shadow-navy)]/70">Consultation fee</span>
        <span className="font-heading font-bold text-xl text-[var(--color-deep-teal)]">
          {formatCurrency(fee, currency)}
        </span>
      </div>

      {/* Calendar slots */}
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-shadow-navy)]/50 mb-3 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          Choose a date & time
        </p>

        {loadingSlots ? (
          <div className="flex items-center justify-center py-8 text-[var(--color-shadow-navy)]/50">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            Loading availability…
          </div>
        ) : slots.length === 0 ? (
          <p className="text-sm text-[var(--color-shadow-navy)]/50 text-center py-4">
            No available slots in the next 2 weeks.
          </p>
        ) : (
          <>
            <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
              {dates.map((dateKey) => {
                const slot = slots.find((s) => s.startTime.startsWith(dateKey))!;
                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => {
                      setSelectedDate(dateKey);
                      setSelectedSlot(null);
                    }}
                    className={`shrink-0 px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
                      selectedDate === dateKey
                        ? "border-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/50 text-[var(--color-deep-teal)]"
                        : "border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)]/70 hover:border-[var(--color-soft-teal)]"
                    }`}
                  >
                    {slot.dateLabel}
                  </button>
                );
              })}
            </div>

            {selectedDate && (
              <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto">
                {timesForDate.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-2 rounded-lg border text-xs font-semibold transition-all text-center ${
                      selectedSlot?.id === slot.id
                        ? "border-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/50 text-[var(--color-deep-teal)]"
                        : "border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)]/70 hover:border-[var(--color-soft-teal)]"
                    }`}
                  >
                    {slot.timeLabel}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Home visit address */}
      {appointmentType === "HOME_VISIT" && (
        <div className="mb-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-shadow-navy)]/50 mb-2">
            Home visit address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Full address including postcode…"
            className="w-full px-3 py-2.5 rounded-lg border border-[var(--color-pale-mint)] text-sm text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)]"
          />
        </div>
      )}

      {/* Notes */}
      <div className="mb-5">
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-shadow-navy)]/50 mb-2">
          Describe your concern (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Brief description of your condition or what you'd like to discuss…"
          className="w-full px-3 py-2.5 rounded-lg border border-[var(--color-pale-mint)] text-sm text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] resize-none"
        />
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <button
        onClick={handleBook}
        disabled={loading || loadingSlots}
        className="w-full py-3.5 rounded-lg bg-[var(--color-deep-teal)] text-white font-bold text-sm hover:bg-[var(--color-soft-teal)] transition-colors disabled:opacity-60 shadow-[0_4px_16px_rgba(23,78,79,0.25)]"
      >
        {loading
          ? "Processing…"
          : !session
            ? "Sign in to Book"
            : `Book — ${formatCurrency(fee, currency)}`}
      </button>

      <p className="text-center text-xs text-[var(--color-shadow-navy)]/40 mt-3">
        {process.env.NEXT_PUBLIC_STRIPE_ENABLED === "true"
          ? "Secure payment via Stripe · Free cancellation 24h before"
          : "Payment collected at consultation · Free cancellation 24h before"}
      </p>
    </div>
  );
}

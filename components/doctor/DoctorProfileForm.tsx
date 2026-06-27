"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Plus, Trash2, CheckCircle, Send } from "lucide-react";
import type { VerificationStatus } from "@/lib/doctor-profile";
import {
  CURRENCIES,
  DEFAULT_COUNTRY,
  DEFAULT_CURRENCY,
  REGISTRATION_NUMBER,
} from "@/lib/platform-config";

const SPECIALTIES = [
  "Neurology",
  "Musculoskeletal",
  "Gynaecological",
  "Paediatric",
  "Sports",
  "Post-surgical",
  "Cardiopulmonary",
];
const LANGUAGES = ["English", "Urdu", "Hindi", "Arabic", "Bengali", "Punjabi", "Pashto", "Sindhi"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Slot = { dayOfWeek: number; startTime: string; endTime: string };
type Profile = {
  id?: string;
  licenseNumber?: string;
  specialties?: string[];
  bio?: string;
  yearsExp?: number;
  languages?: string[];
  consultFee?: number;
  currency?: string;
  homeVisits?: boolean;
  homeVisitFee?: number | null;
  coverageRadius?: number | null;
  city?: string | null;
  country?: string | null;
  address?: string | null;
  slots?: Slot[];
} | null;

export default function DoctorProfileForm({
  existingProfile,
  verificationStatus,
}: {
  existingProfile: Profile;
  verificationStatus: VerificationStatus;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const isVerified = verificationStatus === "verified";
  const isPending = verificationStatus === "pending";

  const [form, setForm] = useState({
    licenseNumber: existingProfile?.licenseNumber ?? "",
    specialties: existingProfile?.specialties ?? [],
    bio: existingProfile?.bio ?? "",
    yearsExp: existingProfile?.yearsExp ?? 0,
    languages: existingProfile?.languages ?? ["English"],
    consultFee: existingProfile?.consultFee ?? 3000,
    currency: existingProfile?.currency ?? DEFAULT_CURRENCY,
    homeVisits: existingProfile?.homeVisits ?? false,
    homeVisitFee: existingProfile?.homeVisitFee ?? 0,
    coverageRadius: existingProfile?.coverageRadius ?? 10,
    city: existingProfile?.city ?? "",
    country: existingProfile?.country ?? DEFAULT_COUNTRY,
    address: existingProfile?.address ?? "",
    slots: (existingProfile?.slots ?? []) as Slot[],
  });

  function toggleItem(field: "specialties" | "languages", item: string) {
    setForm((prev) => {
      const arr = prev[field];
      return {
        ...prev,
        [field]: arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item],
      };
    });
  }

  function addSlot() {
    setForm((prev) => ({
      ...prev,
      slots: [...prev.slots, { dayOfWeek: 1, startTime: "09:00", endTime: "09:30" }],
    }));
  }

  function removeSlot(i: number) {
    setForm((prev) => ({ ...prev, slots: prev.slots.filter((_, idx) => idx !== i) }));
  }

  function updateSlot(i: number, field: keyof Slot, value: string | number) {
    setForm((prev) => ({
      ...prev,
      slots: prev.slots.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)),
    }));
  }

  function validateClient(): string | null {
    if (!form.licenseNumber.trim()) return "License number is required.";
    if (form.specialties.length === 0) return "Select at least one specialty.";
    if (form.languages.length === 0) return "Select at least one language.";
    if (form.bio.trim().length < 20) return "Bio must be at least 20 characters.";
    if (!form.city.trim()) return "City is required.";
    if (!form.country.trim()) return "Country is required.";
    if (form.slots.length === 0) return "Add at least one weekly availability slot.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitted(false);

    const clientError = validateClient();
    if (clientError) {
      setError(clientError);
      return;
    }

    setSaving(true);

    try {
      const res = await fetch("/api/doctors/profile", {
        method: existingProfile?.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to save profile");
      } else {
        setSaved(true);
        if (!isVerified) setSubmitted(true);
        setTimeout(() => setSaved(false), 4000);
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setSaving(false);
    }
  }

  const submitLabel = isVerified
    ? "Save Changes"
    : existingProfile?.id
      ? isPending
        ? "Update & Resubmit for Review"
        : "Submit for Review"
      : "Submit for Review";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {submitted && !isVerified && (
        <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm flex items-start gap-2">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-semibold">Profile submitted for review</p>
            <p className="mt-0.5 text-green-700">
              Our admin team will verify your credentials. You&apos;ll be notified once approved and
              listed on Find a Specialist.
            </p>
          </div>
        </div>
      )}

      <section className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-6">
        <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-5">
          Professional Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
              {REGISTRATION_NUMBER.label} *
            </label>
            <input
              type="text"
              value={form.licenseNumber}
              onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
              required
              placeholder={REGISTRATION_NUMBER.placeholder}
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm"
            />
            <p className="text-xs text-[var(--color-shadow-navy)]/50 mt-1">{REGISTRATION_NUMBER.help}</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
              Years of Experience
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={form.yearsExp}
              onChange={(e) => setForm({ ...form, yearsExp: Number(e.target.value) })}
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm"
            />
          </div>
        </div>

        <div className="mt-5">
          <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
            Professional Bio *
          </label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            rows={5}
            required
            placeholder="Describe your experience, approach to patient care, and areas of expertise…"
            className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm resize-none"
          />
        </div>
      </section>

      <section className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-6">
        <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-2">Specialties *</h2>
        <div className="flex flex-wrap gap-2">
          {SPECIALTIES.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => toggleItem("specialties", spec)}
              className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                form.specialties.includes(spec)
                  ? "bg-[var(--color-deep-teal)] text-white"
                  : "bg-[var(--color-pale-mint)]/50 text-[var(--color-shadow-navy)] hover:bg-[var(--color-pale-mint)]"
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-6">
        <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-2">Languages Spoken *</h2>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => toggleItem("languages", lang)}
              className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                form.languages.includes(lang)
                  ? "bg-[var(--color-soft-teal)] text-white"
                  : "bg-[var(--color-pale-mint)]/50 text-[var(--color-shadow-navy)] hover:bg-[var(--color-pale-mint)]"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-6">
        <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-5">Fees & Location</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
          <div>
            <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
              Consultation Fee *
            </label>
            <input
              type="number"
              min={1}
              value={form.consultFee}
              onChange={(e) => setForm({ ...form, consultFee: Number(e.target.value) })}
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm bg-white"
            >
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">City *</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Karachi"
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">Country *</label>
            <input
              type="text"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="e.g. Pakistan"
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--color-cream)] border border-[var(--color-pale-mint)]">
          <div>
            <p className="font-semibold text-[var(--color-shadow-navy)] text-sm">Available for Home Visits</p>
            <p className="text-xs text-[var(--color-shadow-navy)]/60 mt-0.5">
              Patients can request you to visit their home
            </p>
          </div>
          <button
            type="button"
            onClick={() => setForm({ ...form, homeVisits: !form.homeVisits })}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              form.homeVisits ? "bg-[var(--color-deep-teal)]" : "bg-[var(--color-pale-mint)]"
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                form.homeVisits ? "translate-x-6" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {form.homeVisits && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
                Practice / home base address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="e.g. DHA Phase 5, Karachi"
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm"
              />
              <p className="text-xs text-[var(--color-shadow-navy)]/50 mt-1.5">
                Used to place you on the Home Physio Finder map. City is used if no address is provided.
              </p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
                Home Visit Fee
              </label>
              <input
                type="number"
                min={0}
                value={form.homeVisitFee ?? 0}
                onChange={(e) => setForm({ ...form, homeVisitFee: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-shadow-navy)] mb-1.5">
                Coverage Radius (km)
              </label>
              <input
                type="number"
                min={1}
                value={form.coverageRadius ?? 10}
                onChange={(e) => setForm({ ...form, coverageRadius: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--color-pale-mint)] focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] text-sm"
              />
            </div>
          </div>
        )}
      </section>

      <section className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-6" id="availability">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg">Weekly Availability *</h2>
            <p className="text-sm text-[var(--color-shadow-navy)]/60 mt-1">
              Patients will book specific dates from these recurring slots.
            </p>
          </div>
          <button
            type="button"
            onClick={addSlot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-sm font-semibold hover:bg-[var(--color-soft-teal)] hover:text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add slot
          </button>
        </div>

        {form.slots.length === 0 ? (
          <p className="text-sm text-[var(--color-shadow-navy)]/50 text-center py-6">
            No slots added yet. Add at least one time slot before submitting.
          </p>
        ) : (
          <div className="space-y-3">
            {form.slots.map((slot, i) => (
              <div
                key={i}
                className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-[var(--color-cream)] border border-[var(--color-pale-mint)]"
              >
                <select
                  value={slot.dayOfWeek}
                  onChange={(e) => updateSlot(i, "dayOfWeek", Number(e.target.value))}
                  className="px-3 py-2 rounded-lg border border-[var(--color-pale-mint)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)]"
                >
                  {DAYS.map((d, idx) => (
                    <option key={d} value={idx}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  value={slot.startTime}
                  onChange={(e) => updateSlot(i, "startTime", e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[var(--color-pale-mint)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)]"
                />
                <span className="text-[var(--color-shadow-navy)]/50 text-sm">to</span>
                <input
                  type="time"
                  value={slot.endTime}
                  onChange={(e) => updateSlot(i, "endTime", e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[var(--color-pale-mint)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)]"
                />
                <button
                  type="button"
                  onClick={() => removeSlot(i)}
                  className="ml-auto p-1.5 rounded-lg text-[var(--color-error)] hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-7 py-3 rounded-lg bg-[var(--color-deep-teal)] text-white font-bold text-sm hover:bg-[var(--color-soft-teal)] transition-colors disabled:opacity-60 shadow-[0_4px_16px_rgba(23,78,79,0.25)]"
        >
          {saving ? (
            "Submitting…"
          ) : saved ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Saved!
            </>
          ) : isVerified ? (
            <>
              <Save className="w-4 h-4" />
              {submitLabel}
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

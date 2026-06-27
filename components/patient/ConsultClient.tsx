"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Star, MapPin, BadgeCheck, Search, SlidersHorizontal } from "lucide-react";
import {
  type DoctorListItem,
  SPECIALTY_FILTERS,
  LANGUAGE_FILTERS,
  type SortOption,
  matchesSpecialty,
  sortDoctors,
} from "@/lib/doctors";
import { formatCurrency } from "@/lib/availability";
import { DEFAULT_CURRENCY, FEE_FILTER } from "@/lib/platform-config";

export default function ConsultClient({ doctors }: { doctors: DoctorListItem[] }) {
  const displayDoctors = doctors;

  const [search, setSearch] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [selectedLanguage, setSelectedLanguage] = useState("All");
  const [homeVisitsOnly, setHomeVisitsOnly] = useState(false);
  const [maxFee, setMaxFee] = useState<number>(FEE_FILTER.defaultMax);
  const [sort, setSort] = useState<SortOption>("rating");

  const filtered = useMemo(() => {
    const result = displayDoctors.filter((doc) => {
      const matchSearch =
        !search ||
        doc.name.toLowerCase().includes(search.toLowerCase()) ||
        doc.specialties.some((s) => s.toLowerCase().includes(search.toLowerCase())) ||
        (doc.city ?? "").toLowerCase().includes(search.toLowerCase());

      const matchSpecialty = matchesSpecialty(doc.specialties, selectedSpecialty);
      const matchLanguage =
        selectedLanguage === "All" || doc.languages.includes(selectedLanguage);
      const matchFee = doc.consultFee <= maxFee;
      const matchHome = !homeVisitsOnly || doc.homeVisits;

      return matchSearch && matchSpecialty && matchLanguage && matchFee && matchHome;
    });

    return sortDoctors(result, sort);
  }, [displayDoctors, search, selectedSpecialty, selectedLanguage, maxFee, homeVisitsOnly, sort]);

  const currency = displayDoctors[0]?.currency ?? DEFAULT_CURRENCY;

  return (
    <main>
      <section className="bg-[var(--color-pale-mint)]/40 py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-5xl mb-4">
            Find Your Specialist
          </h1>
          <p className="text-[var(--color-shadow-navy)]/70 text-lg max-w-xl mx-auto mb-8">
            Browse verified physiotherapists by specialty, language, and availability. Book your
            consultation in minutes.
          </p>

          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-shadow-navy)]/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, specialty, or location…"
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[var(--color-pale-mint)] bg-white text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] shadow-sm"
            />
          </div>
        </div>
      </section>

      <section className="py-10 bg-white min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            <aside className="lg:w-60 shrink-0">
              <div className="bg-[var(--color-cream)] rounded-xl border border-[var(--color-pale-mint)] p-5 space-y-5">
                <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-sm flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                </h3>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-shadow-navy)]/50 mb-2.5">
                    Specialty
                  </p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {SPECIALTY_FILTERS.map((spec) => (
                      <button
                        key={spec}
                        onClick={() => setSelectedSpecialty(spec)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${
                          selectedSpecialty === spec
                            ? "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] font-semibold"
                            : "text-[var(--color-shadow-navy)]/70 hover:bg-[var(--color-pale-mint)]/50"
                        }`}
                      >
                        {spec}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-shadow-navy)]/50 mb-2.5">
                    Language
                  </p>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--color-pale-mint)] text-sm bg-white"
                  >
                    {LANGUAGE_FILTERS.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2 text-sm text-[var(--color-shadow-navy)]/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={homeVisitsOnly}
                    onChange={(e) => setHomeVisitsOnly(e.target.checked)}
                    className="accent-[var(--color-deep-teal)]"
                  />
                  Home visits only
                </label>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-shadow-navy)]/50 mb-2.5">
                    Max Fee: {formatCurrency(maxFee, currency)}
                  </p>
                  <input
                    type="range"
                    min={FEE_FILTER.min}
                    max={FEE_FILTER.max}
                    step={FEE_FILTER.step}
                    value={maxFee}
                    onChange={(e) => setMaxFee(Number(e.target.value))}
                    className="w-full accent-[var(--color-deep-teal)]"
                  />
                  <div className="flex justify-between text-xs text-[var(--color-shadow-navy)]/40 mt-1">
                    <span>{formatCurrency(FEE_FILTER.min, currency)}</span>
                    <span>{formatCurrency(FEE_FILTER.max, currency)}</span>
                  </div>
                </div>
              </div>
            </aside>

            <div className="flex-1">
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm text-[var(--color-shadow-navy)]/60">
                  <span className="font-semibold text-[var(--color-deep-teal)]">{filtered.length}</span>{" "}
                  specialist{filtered.length !== 1 ? "s" : ""} found
                </p>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="text-sm px-3 py-1.5 rounded-lg border border-[var(--color-pale-mint)] bg-white"
                >
                  <option value="rating">Highest rated</option>
                  <option value="fee_low">Lowest fee</option>
                  <option value="fee_high">Highest fee</option>
                  <option value="experience">Most experience</option>
                </select>
              </div>

              {filtered.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-[var(--color-shadow-navy)]/50 text-lg mb-2">
                    {doctors.length === 0
                      ? "No verified specialists yet"
                      : "No specialists match your filters"}
                  </p>
                  <p className="text-sm text-[var(--color-shadow-navy)]/40 mb-4">
                    {doctors.length === 0
                      ? "Check back soon — new doctors are approved by our admin team."
                      : "Try adjusting your filters or search term"}
                  </p>
                  {doctors.length === 0 && (
                    <Link
                      href="/auth/register?role=doctor"
                      className="inline-flex px-5 py-2.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
                    >
                      Register as a physiotherapist
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {filtered.map((doc) => (
                    <DoctorCard key={doc.id} doctor={doc} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function DoctorCard({ doctor }: { doctor: DoctorListItem }) {
  const initials = doctor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col sm:flex-row gap-5 p-6 rounded-xl border border-[var(--color-pale-mint)] bg-white hover:shadow-[0_4px_20px_rgba(15,44,43,0.08)] transition-all">
      <div className="shrink-0">
        {doctor.image ? (
          <img
            src={doctor.image}
            alt={doctor.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-[var(--color-pale-mint)]"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center font-heading font-bold text-[var(--color-deep-teal)] text-xl">
            {initials}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg">
                {doctor.name}
              </h3>
              <BadgeCheck className="w-5 h-5 text-[var(--color-success)]" />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {doctor.specialties.map((spec) => (
                <span
                  key={spec}
                  className="px-2.5 py-0.5 rounded-full bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs font-semibold"
                >
                  {spec}
                </span>
              ))}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="font-heading font-bold text-2xl text-[var(--color-deep-teal)]">
              {formatCurrency(doctor.consultFee, doctor.currency)}
            </div>
            <div className="text-xs text-[var(--color-shadow-navy)]/50">/session</div>
          </div>
        </div>

        <p className="text-sm text-[var(--color-shadow-navy)]/70 leading-relaxed line-clamp-2 mb-3">
          {doctor.bio}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--color-shadow-navy)]/60 mb-4">
          {doctor.rating && (
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-semibold text-[var(--color-shadow-navy)]">{doctor.rating}</span>
              <span>({doctor.totalReviews} reviews)</span>
            </div>
          )}
          {(doctor.city || doctor.country) && (
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {[doctor.city, doctor.country].filter(Boolean).join(", ")}
            </div>
          )}
          <span>{doctor.yearsExp} yrs experience</span>
          <div className="flex flex-wrap gap-1">
            {doctor.languages.map((lang) => (
              <span
                key={lang}
                className="px-2 py-0.5 rounded-full bg-[var(--color-cream)] border border-[var(--color-pale-mint)] text-xs"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href={`/patient/consult/${doctor.id}`}
            className="px-5 py-2.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
          >
            Book now
          </Link>
          <Link
            href={`/patient/consult/${doctor.id}`}
            className="px-5 py-2.5 rounded-lg border border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)] text-sm font-semibold hover:bg-[var(--color-pale-mint)]/40 transition-colors"
          >
            View profile
          </Link>
          {doctor.homeVisits && (
            <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-semibold border border-green-200">
              Home visits from {formatCurrency(doctor.homeVisitFee ?? doctor.consultFee, doctor.currency)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

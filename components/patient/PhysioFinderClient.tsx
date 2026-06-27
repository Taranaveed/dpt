"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Star, MapPin, Search, BadgeCheck, Home } from "lucide-react";
import { formatCurrency } from "@/lib/availability";
import type { MapPhysio } from "@/components/patient/PhysioMap";

const PhysioMap = dynamic(() => import("@/components/patient/PhysioMap"), {
  ssr: false,
  loading: () => (
    <div className="rounded-2xl border border-[var(--color-pale-mint)] h-80 sm:h-96 flex items-center justify-center bg-[var(--color-pale-mint)]/20 text-sm text-[var(--color-shadow-navy)]/60">
      Loading map…
    </div>
  ),
});

type Physio = {
  id: string;
  name: string;
  image: string | null;
  specialties: string[];
  languages: string[];
  homeVisitFee: number | null;
  currency: string;
  rating: number | null;
  totalReviews: number;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  coverageRadius: number | null;
};

export default function PhysioFinderClient({ physios }: { physios: Physio[] }) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    if (!search) return physios;
    const q = search.toLowerCase();
    return physios.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.city ?? "").toLowerCase().includes(q) ||
        p.specialties.some((s) => s.toLowerCase().includes(q))
    );
  }, [physios, search]);

  const mapPhysios: MapPhysio[] = useMemo(
    () =>
      filtered
        .filter((p): p is Physio & { latitude: number; longitude: number } =>
          p.latitude != null && p.longitude != null
        )
        .map((p) => ({
          id: p.id,
          name: p.name,
          latitude: p.latitude,
          longitude: p.longitude,
          city: p.city,
          specialties: p.specialties,
          coverageRadius: p.coverageRadius,
        })),
    [filtered]
  );

  function handleSelect(id: string | null) {
    setSelectedId(id);
    if (id && listRef.current) {
      const el = listRef.current.querySelector(`[data-physio-id="${id}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  return (
    <main>
      {/* Hero */}
      <section className="bg-[var(--color-pale-mint)]/40 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[var(--color-deep-teal)] text-xs font-semibold uppercase tracking-widest mb-6 shadow-sm">
            <Home className="w-3.5 h-3.5" />
            Home Visit Service
          </div>
          <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-5xl mb-4">
            Home Physio Finder
          </h1>
          <p className="text-[var(--color-shadow-navy)]/70 text-lg mb-8 max-w-xl mx-auto">
            Can&apos;t travel? We come to you. Find verified physiotherapists who offer home visits in your area.
          </p>

          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-shadow-navy)]/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedId(null);
              }}
              placeholder="Search by city, area or specialty…"
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[var(--color-pale-mint)] bg-white text-[var(--color-shadow-navy)] placeholder-[var(--color-shadow-navy)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-soft-teal)] shadow-sm"
            />
          </div>
        </div>
      </section>

      {/* Map + listings */}
      <section className="bg-white py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <PhysioMap physios={mapPhysios} selectedId={selectedId} onSelect={handleSelect} />

          <p className="mt-3 text-xs text-[var(--color-shadow-navy)]/50 text-center">
            Free map by OpenStreetMap — click a pin to highlight a physiotherapist below.
          </p>

          <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-xl mt-8 mb-5">
            {filtered.length} Physiotherapist{filtered.length !== 1 ? "s" : ""} Available
          </h2>

          <div ref={listRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((physio) => (
              <PhysioCard
                key={physio.id}
                physio={physio}
                selected={selectedId === physio.id}
                onSelect={() => handleSelect(selectedId === physio.id ? null : physio.id)}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-[var(--color-shadow-navy)]/50 text-lg mb-2">
                {physios.length === 0
                  ? "No home-visit physiotherapists yet"
                  : "No physios found for that search"}
              </p>
              <p className="text-sm text-[var(--color-shadow-navy)]/40 max-w-md mx-auto mb-4">
                {physios.length === 0
                  ? "Verified doctors with home visits enabled will appear here once approved."
                  : "Try a different city or specialty."}
              </p>
              {physios.length === 0 && (
                <Link
                  href="/auth/register?role=doctor"
                  className="inline-flex mt-2 px-5 py-2.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
                >
                  Register as a physiotherapist
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function PhysioCard({
  physio,
  selected,
  onSelect,
}: {
  physio: Physio;
  selected: boolean;
  onSelect: () => void;
}) {
  const initials = physio.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      data-physio-id={physio.id}
      onClick={onSelect}
      className={`rounded-xl border bg-white p-5 transition-all cursor-pointer ${
        selected
          ? "border-[var(--color-deep-teal)] shadow-[0_4px_24px_rgba(23,78,79,0.15)] ring-2 ring-[var(--color-deep-teal)]/20"
          : "border-[var(--color-pale-mint)] hover:shadow-[0_4px_20px_rgba(15,44,43,0.10)]"
      }`}
    >
      <div className="flex items-start gap-3 mb-4">
        {physio.image ? (
          <img src={physio.image} alt={physio.name} className="w-14 h-14 rounded-full object-cover" />
        ) : (
          <div className="w-14 h-14 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center font-heading font-bold text-[var(--color-deep-teal)]">
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="font-heading font-bold text-[var(--color-deep-teal)] truncate text-sm">
              {physio.name}
            </h3>
            <BadgeCheck className="w-4 h-4 text-[var(--color-success)] shrink-0" />
          </div>
          <div className="flex flex-wrap gap-1 mt-1">
            {physio.specialties.map((s) => (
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

      <div className="space-y-1.5 mb-4 text-sm text-[var(--color-shadow-navy)]/70">
        {physio.rating && (
          <div className="flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="font-semibold text-[var(--color-shadow-navy)]">{physio.rating}</span>
            <span>({physio.totalReviews} reviews)</span>
          </div>
        )}
        {(physio.city || physio.country) && (
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {[physio.city, physio.country].filter(Boolean).join(", ")}
            {physio.coverageRadius && (
              <span className="text-xs ml-1">· {physio.coverageRadius} km radius</span>
            )}
          </div>
        )}
        <div className="flex flex-wrap gap-1">
          {physio.languages.map((lang) => (
            <span
              key={lang}
              className="px-1.5 py-0.5 rounded bg-[var(--color-cream)] text-xs border border-[var(--color-pale-mint)]"
            >
              {lang}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-[var(--color-pale-mint)]">
        <div>
          <span className="font-heading font-bold text-xl text-[var(--color-deep-teal)]">
            {physio.homeVisitFee != null
              ? formatCurrency(physio.homeVisitFee, physio.currency)
              : "—"}
          </span>
          <span className="text-xs text-[var(--color-shadow-navy)]/50">/home visit</span>
        </div>
        <Link
          href={`/patient/consult/${physio.id}`}
          onClick={(e) => e.stopPropagation()}
          className="px-4 py-2 rounded-lg bg-[var(--color-deep-teal)] text-white text-xs font-bold hover:bg-[var(--color-soft-teal)] transition-colors"
        >
          Request visit
        </Link>
      </div>
    </div>
  );
}

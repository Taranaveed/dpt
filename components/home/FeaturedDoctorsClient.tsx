import Link from "next/link";
import { Star, MapPin, BadgeCheck } from "lucide-react";
import { formatCurrency } from "@/lib/availability";

type Doctor = {
  id: string;
  name: string;
  specialty: string;
  rating: number | null;
  totalReviews: number;
  city: string | null;
  country: string | null;
  consultFee: number;
  currency: string;
  languages: string[];
};

const COLORS = [
  "bg-[var(--color-pale-mint)]",
  "bg-purple-100",
  "bg-pink-100",
];

export default function FeaturedDoctorsClient({ doctors }: { doctors: Doctor[] }) {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-soft-teal)] mb-2">
              Our Specialists
            </p>
            <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-4xl mb-2">
              Featured Doctors
            </h2>
            <p className="text-[var(--color-shadow-navy)] text-sm max-w-md">
              Verified physiotherapists available for online consultations and home visits.
            </p>
          </div>
          <Link
            href="/patient/consult"
            className="shrink-0 px-6 py-3 rounded-lg border-2 border-[var(--color-deep-teal)] text-[var(--color-deep-teal)] font-semibold text-sm hover:bg-[var(--color-pale-mint)] transition-colors"
          >
            View all specialists →
          </Link>
        </div>

        {doctors.length === 0 ? (
          <div className="text-center py-16 rounded-xl border border-dashed border-[var(--color-pale-mint)] bg-[var(--color-cream)]/50">
            <p className="text-[var(--color-shadow-navy)]/60 mb-2">No verified specialists yet.</p>
            <p className="text-sm text-[var(--color-shadow-navy)]/40 mb-4">
              Doctors can register and submit their profile for admin approval.
            </p>
            <Link
              href="/auth/register?role=doctor"
              className="inline-flex px-5 py-2.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
            >
              Join as a physiotherapist
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {doctors.map((doc, i) => {
              const initials = doc.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2);
              const location = [doc.city, doc.country].filter(Boolean).join(", ");

              return (
                <div
                  key={doc.id}
                  className="group rounded-xl border border-[var(--color-pale-mint)] bg-white p-6 hover:shadow-[0_8px_32px_rgba(15,44,43,0.10)] transition-all duration-200 hover:-translate-y-1"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className={`w-16 h-16 rounded-full ${COLORS[i % COLORS.length]} flex items-center justify-center shrink-0 text-[var(--color-deep-teal)] font-heading font-bold text-xl`}
                    >
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-heading font-bold text-[var(--color-deep-teal)] truncate">
                          {doc.name}
                        </h3>
                        <BadgeCheck className="w-4 h-4 text-[var(--color-success)] shrink-0" />
                      </div>
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs font-semibold">
                        {doc.specialty}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-[var(--color-shadow-navy)]/70 mb-4">
                    {doc.rating != null && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                        <span className="font-semibold text-[var(--color-shadow-navy)]">{doc.rating}</span>
                        <span>({doc.totalReviews})</span>
                      </div>
                    )}
                    {location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {location}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {doc.languages.slice(0, 3).map((lang) => (
                      <span
                        key={lang}
                        className="px-2 py-0.5 rounded-full bg-[var(--color-cream)] text-[var(--color-shadow-navy)]/70 text-xs"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-heading font-bold text-2xl text-[var(--color-deep-teal)]">
                        {formatCurrency(doc.consultFee, doc.currency)}
                      </span>
                      <span className="text-xs text-[var(--color-shadow-navy)]/60">/session</span>
                    </div>
                    <Link
                      href={`/patient/consult/${doc.id}`}
                      className="px-5 py-2.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
                    >
                      Book now
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

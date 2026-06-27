import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";

export default function HomePhysioCTA() {
  return (
    <section className="py-20 bg-[var(--color-deep-teal)] relative overflow-hidden">
      {/* Decorative circles */}
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-[var(--color-soft-teal)]/20 translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[var(--color-soft-teal)]/10 -translate-x-1/2 translate-y-1/2" />

      {/* Wave at top */}
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none rotate-180">
        <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path
            d="M0 20 C360 40 720 0 1080 20 C1260 30 1380 10 1440 20 L1440 40 L0 40 Z"
            fill="white"
            fillOpacity="0.05"
          />
        </svg>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--color-soft-teal)]/20 mb-6">
          <MapPin className="w-8 h-8 text-[var(--color-pale-mint)]" />
        </div>

        <h2 className="font-heading font-bold text-[var(--color-cream)] text-4xl sm:text-5xl mb-4">
          Can&apos;t Travel? We Come to You.
        </h2>
        <p className="text-on-dark-muted text-lg mb-10 max-w-xl mx-auto leading-relaxed">
          Browse certified home visit physiotherapists in your area. Filter by specialty, availability,
          and language preference.
        </p>

        <Link
          href="/patient/physio-finder"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-[var(--color-cream)] text-[var(--color-deep-teal)] font-bold text-base hover:bg-white transition-colors duration-200 shadow-[0_4px_24px_rgba(0,0,0,0.2)]"
        >
          Find Home Physios Near Me
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}

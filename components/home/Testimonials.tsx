"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

const testimonials = [
  {
    quote:
      "After my stroke, I struggled to find a physiotherapist who understood both my condition and my cultural background. Your Relief Physio connected me with Dr. Farooq, who speaks Urdu and has been transformative for my recovery.",
    name: "Fatima Hassan",
    specialty: "Neurology",
    rating: 5,
    location: "Lahore",
  },
  {
    quote:
      "I was nervous about pelvic floor therapy, but Dr. Mirza made me feel completely at ease. The video consultation was seamless, and I finally have a personalised plan that's actually working.",
    name: "Priya Sharma",
    specialty: "Gynaecological Physio",
    rating: 5,
    location: "Islamabad",
  },
  {
    quote:
      "As a busy professional with chronic back pain, the home visit option was a game changer. My physio came to me in Karachi, assessed properly, and now I have a clear recovery protocol. Highly recommend.",
    name: "Ahmed Raza",
    specialty: "Musculoskeletal",
    rating: 5,
    location: "Karachi",
  },
];

export default function Testimonials() {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((c) => (c === 0 ? testimonials.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === testimonials.length - 1 ? 0 : c + 1));

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-soft-teal)] mb-3">
            Patient Stories
          </p>
          <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-4xl sm:text-5xl">
            What Our Patients Say
          </h2>
        </div>

        {/* Desktop: 3-column grid */}
        <div className="hidden md:grid grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} testimonial={t} />
          ))}
        </div>

        {/* Mobile: carousel */}
        <div className="md:hidden">
          <TestimonialCard testimonial={testimonials[current]} />
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={prev}
              className="w-10 h-10 rounded-full border border-[var(--color-pale-mint)] flex items-center justify-center hover:bg-[var(--color-pale-mint)] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-1.5">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i === current ? "bg-[var(--color-deep-teal)]" : "bg-[var(--color-pale-mint)]"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={next}
              className="w-10 h-10 rounded-full border border-[var(--color-pale-mint)] flex items-center justify-center hover:bg-[var(--color-pale-mint)] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ testimonial }: { testimonial: (typeof testimonials)[0] }) {
  return (
    <div className="rounded-xl bg-[var(--color-cream)] border border-[var(--color-pale-mint)] p-8 flex flex-col">
      <div className="flex gap-0.5 mb-5">
        {[...Array(testimonial.rating)].map((_, i) => (
          <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
        ))}
      </div>
      <blockquote className="font-accent italic text-[var(--color-shadow-navy)] leading-relaxed mb-6 flex-1">
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center font-heading font-bold text-[var(--color-deep-teal)]">
          {testimonial.name.charAt(0)}
        </div>
        <div>
          <div className="font-semibold text-[var(--color-shadow-navy)] text-sm">{testimonial.name}</div>
          <div className="text-xs text-[var(--color-soft-teal)]">
            {testimonial.specialty} · {testimonial.location}
          </div>
        </div>
      </div>
    </div>
  );
}

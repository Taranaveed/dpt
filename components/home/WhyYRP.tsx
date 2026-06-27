import { ShieldCheck, Globe, Home, BookOpenCheck, Clock, Star } from "lucide-react";

const reasons = [
  {
    icon: ShieldCheck,
    title: "Verified Experts",
    description:
      "Every physiotherapist on our platform is manually verified against professional licensing boards.",
  },
  {
    icon: Globe,
    title: "Cultural Sensitivity",
    description:
      "We match you with practitioners who speak your language and understand your cultural context.",
  },
  {
    icon: Home,
    title: "Online & At-Home",
    description:
      "Book secure video consultations or request a physiotherapist to visit you at home — your choice.",
  },
  {
    icon: BookOpenCheck,
    title: "Evidence-Based Protocols",
    description:
      "Our free library of treatment protocols is written by clinical experts and regularly updated.",
  },
  {
    icon: Clock,
    title: "Flexible Scheduling",
    description:
      "Appointments available morning, evening, and weekends — fitting around your life, not the other way.",
  },
  {
    icon: Star,
    title: "Transparent Reviews",
    description:
      "Genuine, verified patient reviews on every profile so you can make an informed choice.",
  },
];

export default function WhyYRP() {
  return (
    <section className="py-20 bg-[var(--color-cream)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-soft-teal)] mb-3">
            Why Choose Us
          </p>
          <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-4xl sm:text-5xl mb-4">
            Why Your Relief Physio?
          </h2>
          <p className="text-[var(--color-shadow-navy)]/70 max-w-xl mx-auto">
            We built the platform we wished existed — trusted, inclusive, and clinically sound.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((reason, i) => {
            const Icon = reason.icon;
            return (
              <div
                key={i}
                className="flex gap-4 p-6 rounded-xl bg-white border border-[var(--color-pale-mint)] hover:shadow-[0_4px_20px_rgba(15,44,43,0.08)] transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--color-pale-mint)] flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-[var(--color-deep-teal)]" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-[var(--color-deep-teal)] mb-1.5">
                    {reason.title}
                  </h3>
                  <p className="text-sm text-[var(--color-shadow-navy)]/70 leading-relaxed">
                    {reason.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

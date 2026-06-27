import { BookOpen, CalendarCheck, HeartPulse } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: BookOpen,
    title: "Browse",
    description:
      "Explore our free library of evidence-based physiotherapy protocols by specialty — no account required.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Book",
    description:
      "Choose from hundreds of verified physiotherapists. Book online consultations or request a home visit.",
  },
  {
    number: "03",
    icon: HeartPulse,
    title: "Heal",
    description:
      "Attend your consultation via secure video call or at home, receive personalised notes, and recover faster.",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-20 bg-white" id="how-it-works">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-soft-teal)] mb-3">
            Simple Process
          </p>
          <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-4xl sm:text-5xl mb-4">
            How It Works
          </h2>
          <p className="text-[var(--color-shadow-navy)] max-w-2xl mx-auto text-base leading-relaxed">
            From browsing free resources to booking a specialist and completing your recovery — everything you need in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 relative">
          <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-[var(--color-pale-mint)] via-[var(--color-soft-teal)] to-[var(--color-pale-mint)]" />

          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="relative flex flex-col items-center text-center px-6">
                <div className="relative mb-6">
                  <div className="w-24 h-24 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center shadow-[0_4px_20px_rgba(91,154,153,0.2)]">
                    <Icon className="w-10 h-10 text-[var(--color-deep-teal)]" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[var(--color-soft-teal)] text-white text-xs font-bold font-heading flex items-center justify-center shadow-lg">
                    {step.number}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-xl text-[var(--color-deep-teal)] mb-3">
                  {step.title}
                </h3>
                <p className="text-[var(--color-shadow-navy)] leading-relaxed text-sm">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

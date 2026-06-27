import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import Link from "next/link";
import { Brain, Bone, Baby, Heart, ArrowRight, BookOpen, Sparkles, MessageSquare } from "lucide-react";

const specialties = [
  {
    icon: Brain,
    title: "Neurology",
    slug: "neuro",
    description: "Stroke rehabilitation, nerve pain management, balance and coordination disorders, headaches.",
    conditions: ["Stroke Rehabilitation", "Sciatica", "Balance Disorders", "Peripheral Neuropathy"],
    color: "from-purple-50",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    count: 12,
  },
  {
    icon: Bone,
    title: "Musculoskeletal",
    slug: "msk",
    description: "Back pain, joint problems, sports injuries, post-surgical rehabilitation, arthritis management.",
    conditions: ["Lower Back Pain", "Rotator Cuff", "Knee Osteoarthritis", "Tennis Elbow"],
    color: "from-blue-50",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    count: 18,
  },
  {
    icon: Heart,
    title: "Gynaecological",
    slug: "gynaec",
    description: "Pelvic floor rehabilitation, prenatal and postnatal care, women's health physiotherapy.",
    conditions: ["Pelvic Floor Dysfunction", "Prenatal Physio", "Postnatal Recovery", "Prolapse Rehab"],
    color: "from-pink-50",
    iconBg: "bg-pink-100",
    iconColor: "text-pink-600",
    count: 9,
  },
  {
    icon: Baby,
    title: "Paediatric",
    slug: "paeds",
    description: "Developmental physiotherapy, childhood injury recovery, movement disorders in children.",
    conditions: ["Developmental Delay", "Cerebral Palsy", "Flat Feet", "Scoliosis"],
    color: "from-yellow-50",
    iconBg: "bg-yellow-100",
    iconColor: "text-yellow-600",
    count: 10,
  },
];

export default function BrowseLibraryPage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="bg-[var(--color-pale-mint)]/40 py-16 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="absolute bottom-0 w-full" preserveAspectRatio="none">
              <path d="M0 60 C360 100 720 20 1080 60 C1260 80 1380 40 1440 50 L1440 120 L0 120 Z" fill="white" />
            </svg>
          </div>
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[var(--color-deep-teal)] text-xs font-semibold uppercase tracking-widest mb-6 shadow-sm">
              <BookOpen className="w-3.5 h-3.5" />
              Free Resource Library
            </div>
            <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-5xl mb-4">
              General Basics Library
            </h1>
            <p className="text-[var(--color-shadow-navy)]/70 text-lg max-w-2xl mx-auto">
              Evidence-based physiotherapy protocols written by clinical experts. Free to read — no
              account required.
            </p>
          </div>
        </section>

        {/* Disclaimer */}
        <div className="bg-[var(--color-soft-teal)]/10 border-b border-[var(--color-soft-teal)]/20 py-3">
          <p className="max-w-5xl mx-auto px-4 text-center text-xs text-[var(--color-deep-teal)]">
            ⚠️ This content is for educational purposes only and does not constitute medical advice.
            Always consult a qualified physiotherapist before beginning any treatment.
          </p>
        </div>

        {/* Specialties grid */}
        <section className="py-16 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {specialties.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.slug}
                    className={`rounded-2xl border border-[var(--color-pale-mint)] bg-gradient-to-br ${spec.color} to-white p-8 hover:shadow-[0_8px_32px_rgba(15,44,43,0.10)] transition-all duration-200`}
                  >
                    <div className="flex items-start gap-4 mb-5">
                      <div className={`w-14 h-14 rounded-xl ${spec.iconBg} flex items-center justify-center shrink-0`}>
                        <Icon className={`w-7 h-7 ${spec.iconColor}`} />
                      </div>
                      <div>
                        <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-xl">
                          {spec.title}
                        </h2>
                        <span className="text-xs text-[var(--color-shadow-navy)]/50">
                          {spec.count} protocols available
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-[var(--color-shadow-navy)]/70 leading-relaxed mb-5">
                      {spec.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {spec.conditions.map((cond) => (
                        <span
                          key={cond}
                          className="px-3 py-1 rounded-full bg-white text-[var(--color-shadow-navy)]/70 text-xs border border-[var(--color-pale-mint)]"
                        >
                          {cond}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={`/patient/browse/${spec.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
                    >
                      Browse {spec.title}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* AI Chatbot CTA */}
        <section className="py-16 bg-gradient-to-br from-[var(--color-deep-teal)] to-[var(--color-shadow-navy)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/10 text-on-dark text-xs font-semibold uppercase tracking-widest mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              New Feature
            </div>
            <h2 className="font-heading font-bold text-white text-3xl sm:text-4xl mb-4">
              Try Our Specialised AI Chatbots
            </h2>
            <p className="text-on-dark-muted text-base sm:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
              7 AI physiotherapy assistants — one for each speciality. Describe your symptoms,
              get personalised exercise programmes and heat/cold therapy guidance instantly.
            </p>
            <Link
              href="/patient/chat"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[var(--color-deep-teal)] font-semibold text-sm hover:bg-[var(--color-cream)] transition-colors shadow-[0_4px_20px_rgba(0,0,0,0.15)]"
            >
              <MessageSquare className="w-4 h-4" />
              Launch AI Chatbot
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

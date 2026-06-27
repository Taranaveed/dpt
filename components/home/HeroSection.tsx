import Link from "next/link";
import { ArrowRight, Search, MessageSquare, MapPin, BookOpen, Sparkles } from "lucide-react";
import { BRAND } from "@/lib/branding";
import HeroAIRobot from "@/components/home/HeroAIRobot";

const pathways = [
  {
    icon: Search,
    title: "Find a Specialist",
    description: "Book verified physiotherapists online or at home.",
    href: "/patient/consult",
    color: "bg-[var(--color-deep-teal)] text-white",
    iconWrap: "bg-white/20",
  },
  {
    icon: BookOpen,
    title: "Browse Library",
    description: "Free evidence-based protocols by specialty.",
    href: "/patient/browse",
    color: "bg-white border-2 border-[var(--color-deep-teal)] text-[var(--color-deep-teal)]",
    iconWrap: "bg-[var(--color-pale-mint)]",
  },
  {
    icon: MapPin,
    title: "Home Physio",
    description: "Physiotherapists who visit you at home.",
    href: "/patient/physio-finder",
    color: "bg-white border-2 border-[var(--color-pale-mint)] text-[var(--color-shadow-navy)]",
    iconWrap: "bg-green-100",
  },
  {
    icon: MessageSquare,
    title: "AI Chatbots",
    description: "7 free specialist bots — instant exercise plans + PDF.",
    href: "/patient/chat",
    color: "bg-[var(--color-shadow-navy)] text-white",
    iconWrap: "bg-white/15",
    badge: "Free · New",
  },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[var(--color-cream)] pt-16 pb-0">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[var(--color-pale-mint)]/40 -translate-y-1/3 translate-x-1/3 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-0 w-[350px] h-[350px] rounded-full bg-[var(--color-soft-teal)]/10 translate-y-1/3 -translate-x-1/3 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center pb-12">
          {/* 3D AI doctor robot — left on desktop, below headline on mobile */}
          <div className="order-2 lg:order-1">
            <HeroAIRobot />
          </div>

          <div className="order-1 lg:order-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs font-semibold uppercase tracking-widest mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-soft-teal)]" />
              {BRAND.tagline}
            </div>

            <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-4xl sm:text-5xl lg:text-6xl leading-tight mb-6">
              Expert Physiotherapy,{" "}
              <span className="text-[var(--color-soft-teal)]">Wherever You Are.</span>
            </h1>

            <p className="text-lg text-[var(--color-shadow-navy)] leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0">
              Connect with verified physiotherapists, access free treatment protocols, find home
              visits near you — and get instant AI-guided exercise plans when you need them fast.
            </p>

            <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-3 mb-10">
              <Link
                href="/patient/consult"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-[var(--color-deep-teal)] text-white font-semibold text-base hover:bg-[var(--color-soft-teal)] transition-colors shadow-[0_4px_16px_rgba(23,78,79,0.3)] w-full sm:w-auto justify-center"
              >
                Find a Specialist
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/patient/browse"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-lg border-2 border-[var(--color-deep-teal)] text-[var(--color-deep-teal)] font-semibold text-base hover:bg-[var(--color-pale-mint)] transition-colors w-full sm:w-auto justify-center"
              >
                <BookOpen className="w-5 h-5" />
                Browse Free Resources
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-[var(--color-shadow-navy)]">
              {[
                { value: "500+", label: "Verified Physios" },
                { value: "12,000+", label: "Patients Helped" },
                { value: "4.9★", label: "Average Rating" },
              ].map((stat) => (
                <div key={stat.label}>
                  <span className="font-heading font-bold text-xl text-[var(--color-deep-teal)]">
                    {stat.value}
                  </span>
                  <span className="block text-xs text-[var(--color-shadow-navy)] mt-0.5">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-16">
          {pathways.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex flex-col p-5 rounded-2xl ${item.color} hover:shadow-[0_8px_28px_rgba(15,44,43,0.12)] hover:-translate-y-0.5 transition-all duration-200`}
              >
                {item.badge && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-[var(--color-shadow-navy)] text-[10px] font-bold uppercase">
                    <Sparkles className="w-3 h-3" />
                    {item.badge}
                  </span>
                )}
                <div
                  className={`w-11 h-11 rounded-xl ${item.iconWrap} flex items-center justify-center mb-3`}
                >
                  <Icon
                    className={`w-5 h-5 ${item.color.includes("text-white") ? "text-white" : "text-[var(--color-deep-teal)]"}`}
                  />
                </div>
                <h2 className="font-heading font-bold text-base mb-1">{item.title}</h2>
                <p
                  className={`text-sm leading-relaxed flex-1 ${item.color.includes("text-white") ? "text-white/90" : "text-[var(--color-shadow-navy)]"}`}
                >
                  {item.description}
                </p>
                <span
                  className={`inline-flex items-center gap-1 mt-3 text-xs font-semibold ${item.color.includes("text-white") ? "text-white" : "text-[var(--color-soft-teal)]"} group-hover:gap-2 transition-all`}
                >
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="w-full overflow-hidden leading-none -mb-1">
        <svg viewBox="0 0 1440 80" fill="none" preserveAspectRatio="none" className="w-full">
          <path
            d="M0 40 C240 80 480 0 720 40 C960 80 1200 0 1440 40 L1440 80 L0 80 Z"
            fill="#BFD9D6"
            fillOpacity="0.4"
          />
          <path
            d="M0 60 C360 20 720 80 1080 40 C1260 20 1380 60 1440 50 L1440 80 L0 80 Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
}

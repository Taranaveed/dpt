import Link from "next/link";
import { Sparkles, MessageSquare, ArrowRight, Zap } from "lucide-react";

const PREVIEWS = [
  { emoji: "🧠", label: "Neuro", slug: "neuro", color: "bg-purple-100 text-purple-700" },
  { emoji: "🦴", label: "MSK", slug: "msk", color: "bg-blue-100 text-blue-700" },
  { emoji: "⚽", label: "Sports", slug: "sports", color: "bg-green-100 text-green-700" },
  { emoji: "🌸", label: "Women's Health", slug: "gynaec", color: "bg-pink-100 text-pink-700" },
  { emoji: "🧒", label: "Paediatric", slug: "paeds", color: "bg-yellow-100 text-yellow-700" },
  { emoji: "🏥", label: "Post-Op", slug: "postop", color: "bg-orange-100 text-orange-700" },
  { emoji: "🩺", label: "General", slug: "general", color: "bg-teal-100 text-teal-700" },
];

export default function AIChatbotSection() {
  return (
    <section className="py-20 bg-gradient-to-br from-[var(--color-shadow-navy)] to-[var(--color-deep-teal)] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute top-10 left-8 w-72 h-72 rounded-full bg-[var(--color-soft-teal)] blur-3xl" />
        <div className="absolute bottom-10 right-8 w-56 h-56 rounded-full bg-[var(--color-pale-mint)] blur-2xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          {/* Text */}
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-[var(--color-pale-mint)] text-xs font-semibold uppercase tracking-widest mb-6">
              <Zap className="w-3.5 h-3.5" />
              AI-Powered
            </div>
            <h2 className="font-heading font-bold text-white text-4xl leading-tight mb-5">
              7 Specialised<br />
              <span className="text-[var(--color-pale-mint)]">AI Physio Chatbots</span>
            </h2>
            <p className="text-white/70 text-base leading-relaxed mb-6">
              Each AI chatbot is trained for a specific physiotherapy division. It takes your full
              history — symptoms, duration, severity — then recommends tailored exercises and
              heat/cold therapy. No medication. No diagnosis. Just guided rehabilitation.
            </p>

            <ul className="space-y-3 mb-8">
              {[
                "Takes your complete patient history",
                "Provides exercise programmes with sets, reps & frequency",
                "Advises on heat vs cold therapy for your condition",
                "Safe, educational guidance — not a medical prescription",
              ].map((point) => (
                <li key={point} className="flex items-center gap-2.5 text-sm text-white/80">
                  <div className="w-5 h-5 rounded-full bg-[var(--color-pale-mint)]/20 flex items-center justify-center shrink-0">
                    <Sparkles className="w-3 h-3 text-[var(--color-pale-mint)]" />
                  </div>
                  {point}
                </li>
              ))}
            </ul>

            <Link
              href="/patient/chat"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-white text-[var(--color-deep-teal)] font-semibold text-sm hover:bg-[var(--color-pale-mint)] transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Try the AI Chatbots — Free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Chatbot grid preview */}
          <div>
            <div className="grid grid-cols-2 gap-3">
              {PREVIEWS.map((item) => (
                <Link
                  key={item.slug}
                  href={`/patient/chat/${item.slug}`}
                  className="flex items-center gap-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl p-3.5 transition-all group"
                >
                  <div className={`w-9 h-9 rounded-lg ${item.color} flex items-center justify-center text-lg shrink-0`}>
                    {item.emoji}
                  </div>
                  <div>
                    <p className="text-white text-xs font-semibold">{item.label}</p>
                    <p className="text-white/40 text-[10px] group-hover:text-white/60 transition-colors">Chat now →</p>
                  </div>
                </Link>
              ))}
              <div className="flex items-center justify-center bg-white/5 border border-white/10 rounded-xl p-3.5">
                <Link
                  href="/patient/chat"
                  className="text-[var(--color-pale-mint)] text-xs font-medium hover:underline"
                >
                  View all 7 bots →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

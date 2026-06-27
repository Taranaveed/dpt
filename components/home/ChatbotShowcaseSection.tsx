import Link from "next/link";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { ALL_SPECIALTIES } from "@/lib/chat-prompts";

export default function ChatbotShowcaseSection() {
  return (
    <section className="py-20 bg-[var(--color-pale-mint)]/30 relative overflow-hidden" id="ai-chatbots">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-deep-teal)] text-white text-xs font-semibold uppercase tracking-widest mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Also on Your Relief Physio
            </div>
            <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl sm:text-4xl mb-3">
              Free AI Physio Chatbots
            </h2>
            <p className="text-[var(--color-shadow-navy)] text-base leading-relaxed">
              Need guidance before your appointment? Our 7 specialist AI chatbots take your history,
              recommend exercises and heat/cold therapy, and save your plan as a prescription PDF — completely free.
            </p>
          </div>
          <Link
            href="/patient/chat"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-deep-teal)] text-white font-semibold text-sm hover:bg-[var(--color-soft-teal)] transition-colors shrink-0 self-start lg:self-auto"
          >
            View all chatbots
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-10">
          {ALL_SPECIALTIES.map((bot) => (
            <Link
              key={bot.slug}
              href={`/patient/chat/${bot.slug}`}
              className={`group block rounded-2xl border bg-gradient-to-br ${bot.color} ${bot.borderColor} p-5 hover:shadow-[0_8px_28px_rgba(15,44,43,0.1)] hover:-translate-y-0.5 transition-all duration-200`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-11 h-11 rounded-xl ${bot.iconBg} flex items-center justify-center text-xl shrink-0`}>
                  {bot.emoji}
                </div>
                <div className="min-w-0">
                  <h3 className={`font-heading font-bold ${bot.textColor} text-sm truncate`}>
                    {bot.label}
                  </h3>
                  <span className="text-xs text-green-700 font-semibold">Free</span>
                </div>
              </div>
              <p className="text-[var(--color-shadow-navy)] text-sm leading-relaxed mb-3 line-clamp-2">
                {bot.tagline}
              </p>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${bot.textColor}`}>
                Start chat <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-[var(--color-pale-mint)] p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <ul className="space-y-2.5">
              {[
                "3-step patient history performa",
                "Personalised exercise plan with sets & reps",
                "Heat vs cold therapy guidance",
                "Auto-saved prescription PDF download",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-[var(--color-shadow-navy)]">
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-soft-teal)] shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-sm text-[var(--color-shadow-navy)] leading-relaxed">
              AI guidance is educational only — for hands-on care,{" "}
              <Link href="/patient/consult" className="font-semibold text-[var(--color-deep-teal)] hover:underline">
                book a verified Your Relief Physio specialist
              </Link>{" "}
              to review your plan and treat you in person or online.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

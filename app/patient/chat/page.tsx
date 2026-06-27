import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import Link from "next/link";
import { ALL_SPECIALTIES } from "@/lib/chat-prompts";
import { ArrowRight, Sparkles, Brain, MessageSquare } from "lucide-react";

export const metadata = {
  title: "AI Physio Chatbots | Your Relief Physio",
  description:
    "Specialised AI physiotherapy assistants for Neuro, MSK, Sports, Gynaecological, Paediatric, Post-op, and General rehabilitation. Get exercise and therapy guidance.",
};

export default function ChatHubPage() {
  return (
    <>
      <Header />
      <main className="bg-[var(--color-cream)] min-h-screen">
        {/* Hero */}
        <section className="bg-gradient-to-br from-[var(--color-deep-teal)] to-[var(--color-shadow-navy)] py-16 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-10">
            <div className="absolute top-8 left-12 w-64 h-64 rounded-full bg-[var(--color-soft-teal)] blur-3xl" />
            <div className="absolute bottom-4 right-16 w-48 h-48 rounded-full bg-[var(--color-pale-mint)] blur-2xl" />
          </div>
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/10 text-on-dark text-xs font-semibold uppercase tracking-widest mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Rehabilitation
            </div>
            <h1 className="font-heading font-bold text-white text-4xl sm:text-5xl mb-4">
              Your Specialised Physio AI
            </h1>
            <p className="text-on-dark-muted text-lg max-w-2xl mx-auto mb-6 leading-relaxed">
              7 AI chatbots, each trained for a specific physiotherapy division. Describe your condition,
              get tailored exercise programs and heat/cold therapy guidance — instantly, free.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-on-dark-muted">
              <div className="flex items-center gap-1.5">
                <Brain className="w-4 h-4" />
                <span>Takes your full history</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>Recommends exercises only</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>No account required</span>
              </div>
            </div>
          </div>
        </section>

        {/* Disclaimer */}
        <div className="bg-amber-50 border-b border-amber-200 py-3">
          <p className="max-w-5xl mx-auto px-4 text-center text-xs text-amber-800">
            ⚠️ These AI assistants provide educational exercise and therapy guidance only — not medical diagnosis or prescription.
            Always consult a qualified physiotherapist before beginning any treatment programme.
          </p>
        </div>

        {/* Chatbot grid */}
        <section className="py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl mb-2">
                Choose Your Speciality
              </h2>
              <p className="text-[var(--color-shadow-navy)]/60 text-sm">
                Select the chatbot that best matches your condition for the most relevant guidance.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {ALL_SPECIALTIES.map((spec) => (
                <Link
                  key={spec.slug}
                  href={`/patient/chat/${spec.slug}`}
                  className={`group block rounded-2xl border bg-gradient-to-br ${spec.color} ${spec.borderColor} p-6 hover:shadow-[0_8px_32px_rgba(15,44,43,0.12)] hover:-translate-y-1 transition-all duration-200`}
                >
                  <div className={`w-14 h-14 rounded-xl ${spec.iconBg} flex items-center justify-center text-2xl mb-4`}>
                    {spec.emoji}
                  </div>
                  <h3 className={`font-heading font-bold ${spec.textColor} text-base mb-1.5`}>
                    {spec.label}
                  </h3>
                  <p className="text-[var(--color-shadow-navy)]/60 text-xs leading-relaxed mb-4">
                    {spec.tagline}
                  </p>
                  <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${spec.textColor} group-hover:gap-2.5 transition-all`}>
                    Start Chat
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-12 bg-white border-t border-[var(--color-pale-mint)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-2xl text-center mb-8">
              How the AI Chatbot Works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  step: "1",
                  title: "Fill in your history performa",
                  desc: "Complete a 3-step intake form — personal details, your condition, medical background, and specialty-specific questions.",
                },
                {
                  step: "2",
                  title: "AI reads your full history",
                  desc: "Your performa is sent to the AI automatically. It won't re-ask what you've already told it.",
                },
                {
                  step: "3",
                  title: "Get a tailored plan",
                  desc: "Receive a personalised exercise programme and heat/cold therapy plan. Ask follow-ups to refine it.",
                },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-deep-teal)] text-white font-bold text-lg flex items-center justify-center mx-auto mb-3">
                    {item.step}
                  </div>
                  <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-sm mb-2">{item.title}</h3>
                  <p className="text-[var(--color-shadow-navy)]/60 text-xs leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

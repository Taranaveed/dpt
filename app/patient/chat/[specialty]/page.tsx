import { notFound } from "next/navigation";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import Link from "next/link";
import { SPECIALTY_CONFIG, ALL_SPECIALTIES, type SpecialtySlug } from "@/lib/chat-prompts";
import ChatSession from "@/components/patient/ChatSession";
import { ArrowLeft, ChevronRight } from "lucide-react";

export function generateStaticParams() {
  return ALL_SPECIALTIES.map((s) => ({ specialty: s.slug }));
}

export async function generateMetadata({ params }: { params: { specialty: string } }) {
  const config = SPECIALTY_CONFIG[params.specialty as SpecialtySlug];
  if (!config) return {};
  return {
    title: `${config.label} AI Chat | Your Relief Physio`,
    description: `${config.tagline}. Get personalised exercise and therapy guidance from our ${config.label} AI assistant.`,
  };
}

export default function SpecialtyChatPage({ params }: { params: { specialty: string } }) {
  const config = SPECIALTY_CONFIG[params.specialty as SpecialtySlug];

  if (!config) notFound();

  const otherSpecialties = ALL_SPECIALTIES.filter((s) => s.slug !== config.slug).slice(0, 3);

  return (
    <>
      <Header />
      <main className="bg-[var(--color-cream)] min-h-screen">
        {/* Breadcrumb */}
        <div className="border-b border-[var(--color-pale-mint)] bg-white px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-2 text-xs text-[var(--color-shadow-navy)]/50">
            <Link href="/" className="hover:text-[var(--color-deep-teal)] transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/patient/chat" className="hover:text-[var(--color-deep-teal)] transition-colors">AI Chatbots</Link>
            <ChevronRight className="w-3 h-3" />
            <span className={`font-medium ${config.textColor}`}>{config.label}</span>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back button */}
          <Link
            href="/patient/chat"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--color-shadow-navy)]/60 hover:text-[var(--color-deep-teal)] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All AI Chatbots
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Chat window */}
            <div className="lg:col-span-2 h-[680px] relative">
              <ChatSession specialty={config.slug} config={config} />
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              {/* About this bot */}
              <div className={`rounded-2xl border bg-gradient-to-br ${config.color} ${config.borderColor} p-5`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl ${config.iconBg} flex items-center justify-center text-xl`}>
                    {config.emoji}
                  </div>
                  <h3 className={`font-heading font-bold ${config.textColor} text-sm`}>{config.label}</h3>
                </div>
                <p className="text-[var(--color-shadow-navy)]/70 text-xs leading-relaxed mb-4">
                  {config.tagline}
                </p>
                <div className="space-y-2">
                  {[
                    "Fill in your history performa first",
                    "AI reads your full history automatically",
                    "Treatment plan saved as PDF prescription",
                    "Re-download anytime from chat or dashboard",
                  ].map((point) => (
                    <div key={point} className="flex items-center gap-2 text-xs text-[var(--color-shadow-navy)]/70">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-deep-teal)] shrink-0" />
                      {point}
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips for best results */}
              <div className="rounded-2xl border border-[var(--color-pale-mint)] bg-white p-5">
                <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-sm mb-3">
                  About the history performa
                </h3>
                <ul className="space-y-2 text-xs text-[var(--color-shadow-navy)]/70">
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-deep-teal)] font-bold mt-0.5">1.</span>
                    Complete all 3 steps — personal details, condition, background
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-deep-teal)] font-bold mt-0.5">2.</span>
                    Answer specialty-specific questions for {config.label}
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-deep-teal)] font-bold mt-0.5">3.</span>
                    The AI uses your performa to skip repetitive questions
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-deep-teal)] font-bold mt-0.5">4.</span>
                    Edit your performa anytime using the clipboard icon in chat
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-deep-teal)] font-bold mt-0.5">5.</span>
                    Use follow-up questions to refine your exercise plan
                  </li>
                </ul>
              </div>

              {/* Want a real physio */}
              <div className="rounded-2xl border border-[var(--color-soft-teal)]/30 bg-[var(--color-deep-teal)] p-5 text-white">
                <h3 className="font-heading font-bold text-sm mb-2">Want a real physiotherapist?</h3>
                <p className="text-on-dark-muted text-xs mb-4 leading-relaxed">
                  Browse our verified physiotherapists and book a session — online or in-person.
                </p>
                <Link
                  href="/patient/consult"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-[var(--color-deep-teal)] text-xs font-semibold hover:bg-[var(--color-pale-mint)] transition-colors"
                >
                  Find a Specialist
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Other chatbots */}
              <div className="rounded-2xl border border-[var(--color-pale-mint)] bg-white p-5">
                <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-sm mb-3">
                  Other AI Chatbots
                </h3>
                <div className="space-y-2">
                  {otherSpecialties.map((spec) => (
                    <Link
                      key={spec.slug}
                      href={`/patient/chat/${spec.slug}`}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-[var(--color-pale-mint)]/40 transition-colors group"
                    >
                      <div className={`w-8 h-8 rounded-lg ${spec.iconBg} flex items-center justify-center text-base`}>
                        {spec.emoji}
                      </div>
                      <span className={`text-xs font-medium ${spec.textColor} group-hover:underline`}>
                        {spec.label}
                      </span>
                      <ChevronRight className="w-3 h-3 text-[var(--color-shadow-navy)]/30 ml-auto" />
                    </Link>
                  ))}
                  <Link
                    href="/patient/chat"
                    className="block text-center text-xs text-[var(--color-deep-teal)] font-medium mt-1 hover:underline"
                  >
                    View all 7 chatbots →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

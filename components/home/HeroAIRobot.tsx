"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Bot, MessageSquare } from "lucide-react";

const DoctorRobotCanvas = dynamic(() => import("@/components/home/DoctorRobotCanvas"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center">
      <div className="text-sm text-[var(--color-shadow-navy)]/50 animate-pulse">Initialising assistant…</div>
    </div>
  ),
});

const ROBOT_MESSAGES = [
  {
    label: "Personalised assessment",
    message:
      "Tell me where it hurts and how long it has been — I'll tailor an exercise plan to your symptoms.",
    href: "/patient/chat/general",
  },
  {
    label: "Recovery programme",
    message:
      "Based on your history, I can recommend mobility drills with clear sets, reps, and daily frequency.",
    href: "/patient/chat/msk",
  },
  {
    label: "Thermal therapy",
    message:
      "I'll guide you on when heat or cold therapy is appropriate — and how to apply it safely at home.",
    href: "/patient/chat/sports",
  },
  {
    label: "Specialist pathways",
    message:
      "Neurological, musculoskeletal, and post-operative care — each programme adapted to your needs.",
    href: "/patient/chat/neuro",
  },
  {
    label: "Treatment summary",
    message:
      "Receive a structured exercise summary you can follow at home or share with your physiotherapist.",
    href: "/patient/chat",
  },
] as const;

const SAMPLE_PLANS = [
  "Hip bridges · 2 × 10 · Daily",
  "Shoulder rolls · 3 × 12 · Twice daily",
  "Ice 15 min · Rest · Elevate",
  "Balance holds · 3 × 30 sec",
  "Mobility flow · 10 min · AM/PM",
] as const;

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-[var(--color-soft-teal)]"
          style={{
            animation: "robot-typing-dot 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </div>
  );
}

function RobotConversation() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"typing" | "message">("typing");

  useEffect(() => {
    setPhase("typing");
    const typingTimer = window.setTimeout(() => setPhase("message"), 1500);
    return () => window.clearTimeout(typingTimer);
  }, [index]);

  useEffect(() => {
    if (phase !== "message") return;
    const holdTimer = window.setTimeout(() => {
      setIndex((i) => (i + 1) % ROBOT_MESSAGES.length);
    }, 4800);
    return () => window.clearTimeout(holdTimer);
  }, [phase, index]);

  const current = ROBOT_MESSAGES[index];
  const [planTitle, ...planRest] = SAMPLE_PLANS[index].split(" · ");

  return (
    <div className="flex flex-col gap-3 justify-center h-full py-4 sm:py-6 pr-1">
      <Link
        href={current.href}
        className="group block rounded-2xl rounded-bl-md bg-white/95 backdrop-blur-sm border border-[var(--color-pale-mint)] shadow-[0_8px_24px_rgba(22,56,68,0.1)] hover:border-[var(--color-soft-teal)] hover:shadow-[0_12px_28px_rgba(22,56,68,0.14)] transition-all"
      >
        <div className="px-3.5 pt-3 pb-1.5 border-b border-[var(--color-pale-mint)]/60">
          <div className="flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)] shrink-0"
              style={{ animation: "robot-pulse-ring 2s ease-in-out infinite" }}
            />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-soft-teal)]">
              AI Physio Assistant
            </span>
          </div>
        </div>

        {phase === "typing" ? (
          <TypingIndicator />
        ) : (
          <div key={index} className="px-3.5 py-3 animate-[robot-bubble-in_0.45s_ease-out_both]">
            <p className="text-xs font-semibold text-[var(--color-deep-teal)] mb-1.5">
              {current.label}
            </p>
            <p className="text-xs text-[var(--color-shadow-navy)]/75 leading-relaxed">
              {current.message}
            </p>
          </div>
        )}
      </Link>

      <div
        className="rounded-xl rounded-bl-md bg-[var(--color-shadow-navy)] text-white px-3.5 py-3 shadow-lg border border-white/10 transition-opacity duration-300"
        style={{ opacity: phase === "message" ? 1 : 0.45 }}
      >
        <p className="text-[9px] uppercase tracking-wider text-white/55 mb-1.5 font-semibold">
          Sample plan
        </p>
        <p className="text-xs leading-relaxed text-white/90 font-medium">{planTitle}</p>
        {planRest.length > 0 && (
          <p className="text-[11px] leading-relaxed text-white/70 mt-0.5">
            {planRest.join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}

export default function HeroAIRobot() {
  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div className="absolute -inset-4 rounded-[2rem] bg-[var(--color-pale-mint)]/50 blur-2xl pointer-events-none" />

      <div className="relative rounded-[1.75rem] bg-gradient-to-b from-white via-[var(--color-cream)] to-[var(--color-pale-mint)]/40 border border-[var(--color-pale-mint)] shadow-[0_24px_64px_rgba(22,56,68,0.12)] overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 pt-4 pb-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-deep-teal)] text-white text-[10px] sm:text-xs font-semibold uppercase tracking-wider shadow-lg">
            <Bot className="w-3.5 h-3.5" strokeWidth={2} />
            AI Care Assistant
          </div>
          <span className="inline-flex px-2.5 py-1 rounded-full bg-white/90 text-[var(--color-deep-teal)] text-[10px] font-medium border border-[var(--color-pale-mint)] whitespace-nowrap">
            7 specialities · Free
          </span>
        </div>

        <div className="px-4 sm:px-5 pb-3">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-2 sm:gap-0 min-h-[320px] sm:min-h-[380px] rounded-2xl bg-gradient-to-br from-[var(--color-pale-mint)]/10 via-transparent to-[var(--color-pale-mint)]/20 overflow-hidden">
            {/* Messages — left */}
            <div className="relative z-10 px-1 sm:px-4 order-2 sm:order-1">
              <RobotConversation />
            </div>

            {/* Robot — right, larger */}
            <div className="relative order-1 sm:order-2 h-[260px] sm:h-auto min-h-[280px] sm:min-h-[380px]">
              <div className="absolute inset-0 sm:-right-2 bg-gradient-to-l from-[var(--color-pale-mint)]/25 to-transparent pointer-events-none rounded-r-2xl" />
              <DoctorRobotCanvas variant="hero" />
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--color-pale-mint)] bg-white/90 backdrop-blur-sm px-4 sm:px-6 py-4">
          <p className="text-xs sm:text-sm text-[var(--color-shadow-navy)]/70 mb-3 text-center sm:text-left leading-relaxed">
            Intelligent physiotherapy guidance — personalised exercise plans, thermal therapy advice,
            and specialist support available instantly.
          </p>
          <Link
            href="/patient/chat"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[var(--color-shadow-navy)] text-white text-sm font-semibold hover:bg-[var(--color-deep-teal)] transition-colors shadow-[0_4px_16px_rgba(22,56,68,0.2)]"
          >
            <MessageSquare className="w-4 h-4" />
            Start your assessment
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

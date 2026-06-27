"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Bot, User, AlertCircle, RefreshCw, Sparkles, ClipboardList, RotateCcw, FileDown, CheckCircle2 } from "lucide-react";
import type { SpecialtySlug, SpecialtyConfig } from "@/lib/chat-prompts";
import type { PatientPerforma } from "@/lib/chat-performa";
import { saveAndDownloadPrescription } from "@/lib/prescription-client";
import { getLocalPrescriptionByMessageId } from "@/lib/prescription-storage";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  prescriptionNo?: string;
}

interface AIChatbotProps {
  specialty: SpecialtySlug;
  config: SpecialtyConfig;
  performa: PatientPerforma;
  autoStart?: boolean;
  onEditPerforma: () => void;
  onResetSession: () => void;
}

const STARTER_QUESTIONS: Record<SpecialtySlug, string[]> = {
  general: [
    "Can you adjust my plan for morning stiffness?",
    "Which exercises should I avoid?",
    "How often should I use ice vs heat?",
  ],
  neuro: [
    "I feel unsteady on stairs — what exercises help?",
    "Can you simplify the balance exercises?",
    "How long should I hold each stretch?",
  ],
  gynaec: [
    "Are these pelvic floor exercises safe at my stage?",
    "Can you suggest gentle core exercises?",
    "When should I progress to harder exercises?",
  ],
  paeds: [
    "Can you make the exercises more fun for my child?",
    "How long should we practice each day?",
    "What signs mean we should see a physio in person?",
  ],
  msk: [
    "Should I exercise through the pain?",
    "Can you add desk-friendly stretches?",
    "How do I progress when pain improves?",
  ],
  sports: [
    "When can I return to running?",
    "What cross-training can I do while injured?",
    "Can you add sport-specific drills?",
  ],
  postop: [
    "Am I progressing at the right pace?",
    "Which movements should I still avoid?",
    "When can I increase my walking distance?",
  ],
};

const AUTO_START_MESSAGE =
  "I've completed my patient history performa. Please review my details and provide a personalised exercise programme with heat/cold therapy recommendations tailored to my situation.";

export default function AIChatbot({
  specialty,
  config,
  performa,
  autoStart = false,
  onEditPerforma,
  onResetSession,
}: AIChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hello! I've received your history performa for ${config.label}. I'll use your details to build a tailored exercise and therapy plan.\n\nClick "Get my personalised plan" below, or ask any follow-up questions.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [planRequested, setPlanRequested] = useState(false);
  const [prescriptionNotice, setPrescriptionNotice] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const autoStartedRef = useRef(false);
  const firstPlanSavedRef = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(
    async (content: string, options?: { hidden?: boolean }) => {
      if (!content.trim() || isLoading) return;

      const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content };
      const assistantId = `a-${Date.now() + 1}`;

      if (!options?.hidden) {
        setMessages((prev) => [...prev, userMsg]);
      } else {
        setMessages((prev) => [...prev, userMsg]);
      }

      setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "" }]);
      setInput("");
      setIsLoading(true);
      setError(null);

      try {
        const historyForApi = [...messages, userMsg]
          .filter((m) => m.content.trim() && m.id !== "welcome")
          .map((m) => ({ role: m.role, content: m.content }));

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: historyForApi,
            specialty,
            performa,
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          let message = `Server error ${response.status}`;
          try {
            const parsed = JSON.parse(errText) as { error?: string };
            if (parsed.error) message = parsed.error;
          } catch {
            if (errText) message = errText;
          }
          throw new Error(message);
        }

        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullContent += decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: fullContent } : m))
          );
        }

        if (!fullContent.trim()) {
          throw new Error("The AI returned an empty response. Please try again.");
        }

        // Auto-save substantial assistant responses as prescription PDF
        if (fullContent.trim().length > 120 && assistantId !== "welcome") {
          const isFirstPlan = !firstPlanSavedRef.current;
          const result = await saveAndDownloadPrescription({
            treatmentPlan: fullContent,
            performa,
            specialty,
            specialtyLabel: config.label,
            messageId: assistantId,
            autoDownload: isFirstPlan,
          });

          if (result) {
            firstPlanSavedRef.current = true;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, prescriptionNo: result.prescriptionNo } : m
              )
            );
            setPrescriptionNotice(
              isFirstPlan
                ? `Prescription ${result.prescriptionNo} saved and downloaded as PDF.`
                : `Prescription ${result.prescriptionNo} saved.`
            );
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages, specialty, performa, config.label]
  );

  const handleDownloadPrescription = async (message: Message) => {
    setDownloadingId(message.id);
    try {
      const local = getLocalPrescriptionByMessageId(message.id);
      if (local) {
        const { redownloadPrescription } = await import("@/lib/prescription-client");
        await redownloadPrescription(local);
        return;
      }
      await saveAndDownloadPrescription({
        treatmentPlan: message.content,
        performa,
        specialty,
        specialtyLabel: config.label,
        messageId: message.id,
        autoDownload: true,
      });
    } finally {
      setDownloadingId(null);
    }
  };

  useEffect(() => {
    if (autoStart && !autoStartedRef.current) {
      autoStartedRef.current = true;
      setPlanRequested(true);
      sendMessage(AUTO_START_MESSAGE);
    }
  }, [autoStart, sendMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const requestPlan = () => {
    if (planRequested && messages.length > 3) {
      sendMessage("Please update my exercise plan based on our conversation so far.");
    } else {
      setPlanRequested(true);
      sendMessage(AUTO_START_MESSAGE);
    }
  };

  const showStarters = planRequested && !isLoading;

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-[var(--color-pale-mint)] shadow-[0_2px_16px_rgba(15,44,43,0.08)] overflow-hidden">
      {/* Header */}
      <div className={`px-5 py-4 bg-gradient-to-r ${config.color} border-b border-[var(--color-pale-mint)]`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${config.iconBg} flex items-center justify-center text-xl shrink-0`}>
            {config.emoji}
          </div>
          <div className="min-w-0">
            <h2 className={`font-heading font-bold ${config.textColor} text-base`}>{config.label} AI Assistant</h2>
            <p className="text-[var(--color-shadow-navy)]/60 text-xs truncate">
              Plan tailored to your history performa
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onEditPerforma}
              title="Edit history performa"
              className="p-2 rounded-lg bg-white/60 hover:bg-white text-[var(--color-shadow-navy)]/70 hover:text-[var(--color-deep-teal)] transition-colors"
            >
              <ClipboardList className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onResetSession}
              title="Start new session"
              className="p-2 rounded-lg bg-white/60 hover:bg-white text-[var(--color-shadow-navy)]/70 hover:text-[var(--color-deep-teal)] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 border border-green-200">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-green-700 text-xs font-medium hidden sm:inline">Online</span>
            </div>
          </div>
        </div>

        {/* Performa summary chip */}
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="px-2.5 py-1 rounded-full bg-white/70 text-[10px] font-medium text-[var(--color-shadow-navy)]/70">
            {performa.mainComplaint.slice(0, 40)}{performa.mainComplaint.length > 40 ? "…" : ""}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/70 text-[10px] font-medium text-[var(--color-shadow-navy)]/70">
            Pain {performa.painLevel}/10
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/70 text-[10px] font-medium text-[var(--color-shadow-navy)]/70">
            {performa.duration}
          </span>
        </div>
      </div>

      {/* Prescription saved notice */}
      {prescriptionNotice && (
        <div className="px-4 py-2.5 bg-green-50 border-b border-green-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <p className="text-green-800 text-xs flex-1">{prescriptionNotice}</p>
          <button
            onClick={() => setPrescriptionNotice(null)}
            className="text-green-700 text-xs underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Disclaimer */}
      {showDisclaimer && (
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-amber-800 text-xs flex-1">
            <strong>Educational use only.</strong> This AI provides exercise and therapy guidance — not medical diagnosis. Always consult a qualified physiotherapist before starting treatment.
          </p>
          <button onClick={() => setShowDisclaimer(false)} className="text-amber-600 hover:text-amber-800 text-xs underline shrink-0">
            Got it
          </button>
        </div>
      )}

      {/* Get plan CTA (before auto-start or if user skipped) */}
      {!planRequested && !isLoading && (
        <div className="px-4 py-3 bg-[var(--color-pale-mint)]/30 border-b border-[var(--color-pale-mint)]">
          <button
            type="button"
            onClick={requestPlan}
            className="w-full py-2.5 rounded-xl bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Get my personalised plan
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4 min-h-0">
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}>
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                message.role === "user"
                  ? "bg-[var(--color-deep-teal)] text-white"
                  : `${config.iconBg} ${config.textColor}`
              }`}
            >
              {message.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                message.role === "user"
                  ? "bg-[var(--color-deep-teal)] text-white rounded-tr-sm"
                  : "bg-[var(--color-pale-mint)]/40 text-[var(--color-shadow-navy)] rounded-tl-sm"
              }`}
            >
              {message.content || (
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[var(--color-deep-teal)]/40 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-[var(--color-deep-teal)]/40 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-[var(--color-deep-teal)]/40 rounded-full animate-bounce [animation-delay:300ms]" />
                </span>
              )}

              {message.role === "assistant" && message.content && message.id !== "welcome" && (
                <div className="mt-3 pt-3 border-t border-[var(--color-pale-mint)]">
                  <button
                    type="button"
                    onClick={() => handleDownloadPrescription(message)}
                    disabled={downloadingId === message.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs font-semibold hover:bg-[var(--color-pale-mint)]/50 transition-colors disabled:opacity-50"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    {downloadingId === message.id
                      ? "Generating PDF…"
                      : message.prescriptionNo
                        ? `Download ${message.prescriptionNo}`
                        : "Save as Prescription PDF"}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError(null)} className="flex items-center gap-1 text-xs font-medium hover:underline">
              <RefreshCw className="w-3 h-3" /> Dismiss
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Follow-up starters */}
      {showStarters && (
        <div className="px-4 pb-3 border-t border-[var(--color-pale-mint)]">
          <p className="text-xs text-[var(--color-shadow-navy)]/50 mt-3 mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Follow-up questions
          </p>
          <div className="flex flex-col gap-1.5">
            {STARTER_QUESTIONS[specialty].map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                disabled={isLoading}
                className="text-left text-xs text-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/50 hover:bg-[var(--color-pale-mint)] border border-[var(--color-pale-mint)] rounded-lg px-3 py-2 transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-4 py-3 border-t border-[var(--color-pale-mint)] bg-[var(--color-cream)]/30">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a follow-up or request plan changes…"
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[var(--color-pale-mint)] text-sm text-[var(--color-shadow-navy)] placeholder:text-[var(--color-shadow-navy)]/40 focus:outline-none focus:border-[var(--color-soft-teal)] focus:ring-2 focus:ring-[var(--color-soft-teal)]/20 disabled:opacity-50 transition-colors"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="w-10 h-10 rounded-xl bg-[var(--color-deep-teal)] text-white flex items-center justify-center hover:bg-[var(--color-soft-teal)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-center text-[10px] text-[var(--color-shadow-navy)]/30 mt-2">
          AI may make mistakes. Verify important information with a healthcare professional.
        </p>
      </div>
    </div>
  );
}

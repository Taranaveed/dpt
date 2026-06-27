"use client";

import { useState, useEffect } from "react";
import HistoryPerforma from "@/components/patient/HistoryPerforma";
import AIChatbot from "@/components/patient/AIChatbot";
import type { SpecialtySlug, SpecialtyConfig } from "@/lib/chat-prompts";
import {
  loadPerforma,
  savePerforma,
  clearPerforma,
  type PatientPerforma,
} from "@/lib/chat-performa";

interface ChatSessionProps {
  specialty: SpecialtySlug;
  config: SpecialtyConfig;
}

export default function ChatSession({ specialty, config }: ChatSessionProps) {
  const [performa, setPerforma] = useState<PatientPerforma | null>(null);
  const [showForm, setShowForm] = useState(true);
  const [autoStart, setAutoStart] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadPerforma(specialty);
    if (saved) {
      setPerforma(saved);
      setShowForm(false);
    }
    setHydrated(true);
  }, [specialty]);

  const handlePerformaComplete = (data: PatientPerforma) => {
    savePerforma(specialty, data);
    setPerforma(data);
    setShowForm(false);
    setAutoStart(true);
  };

  const handleEditPerforma = () => {
    setShowForm(true);
    setAutoStart(false);
  };

  const handleResetSession = () => {
    clearPerforma(specialty);
    setPerforma(null);
    setShowForm(true);
    setAutoStart(false);
  };

  if (!hydrated) {
    return (
      <div className="h-[680px] rounded-2xl border border-[var(--color-pale-mint)] bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--color-deep-teal)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (showForm) {
    return (
      <HistoryPerforma
        specialty={specialty}
        config={config}
        initialData={performa}
        onComplete={handlePerformaComplete}
        onCancel={performa ? () => setShowForm(false) : undefined}
      />
    );
  }

  return (
    <AIChatbot
      specialty={specialty}
      config={config}
      performa={performa!}
      autoStart={autoStart}
      onEditPerforma={handleEditPerforma}
      onResetSession={handleResetSession}
    />
  );
}

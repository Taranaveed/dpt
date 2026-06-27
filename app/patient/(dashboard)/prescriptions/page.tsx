"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Download, Calendar, ArrowRight, Sparkles } from "lucide-react";
import { loadLocalPrescriptions, type SavedPrescription } from "@/lib/prescription-storage";

export default function PrescriptionsPage() {
  const [localPrescriptions, setLocalPrescriptions] = useState<SavedPrescription[]>([]);
  const [dbPrescriptions, setDbPrescriptions] = useState<
    { id: string; prescriptionNo: string; specialtyLabel: string; chiefComplaint: string; painLevel: number; createdAt: string }[]
  >([]);

  useEffect(() => {
    setLocalPrescriptions(loadLocalPrescriptions());

    fetch("/api/prescriptions")
      .then((r) => (r.ok ? r.json() : { prescriptions: [] }))
      .then((data) => setDbPrescriptions(data.prescriptions ?? []))
      .catch(() => {});
  }, []);

  const downloadFromApi = async (prescription: SavedPrescription) => {
    const res = await fetch("/api/prescriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        treatmentPlan: prescription.treatmentPlan,
        performa: prescription.performa,
        specialty: prescription.specialty,
        specialtyLabel: prescription.specialtyLabel,
        prescriptionNo: prescription.prescriptionNo,
        save: false,
      }),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${prescription.prescriptionNo}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadDbPrescription = (id: string, prescriptionNo: string) => {
    const a = document.createElement("a");
    a.href = `/api/prescriptions/${id}/pdf`;
    a.download = `${prescriptionNo}.pdf`;
    a.click();
  };

  const allItems = [
    ...dbPrescriptions.map((p) => ({ ...p, source: "account" as const })),
    ...localPrescriptions
      .filter((lp) => !dbPrescriptions.some((dp) => dp.prescriptionNo === lp.prescriptionNo))
      .map((p) => ({
        id: p.id,
        prescriptionNo: p.prescriptionNo,
        specialtyLabel: p.specialtyLabel,
        chiefComplaint: p.chiefComplaint,
        painLevel: p.painLevel,
        createdAt: p.createdAt,
        source: "local" as const,
        local: p,
      })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl">
          My Prescriptions
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mt-1">
          AI-generated exercise and therapy plans saved from your chatbot consultations.
        </p>
      </div>

      {allItems.length === 0 ? (
        <div className="bg-white rounded-xl border border-[var(--color-pale-mint)] p-12 text-center">
          <FileText className="w-12 h-12 mx-auto mb-4 text-[var(--color-shadow-navy)]/20" />
          <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-2">
            No prescriptions yet
          </h2>
          <p className="text-sm text-[var(--color-shadow-navy)]/60 mb-6 max-w-md mx-auto">
            Complete an AI chatbot consultation and your treatment plan will be automatically saved as a downloadable PDF prescription.
          </p>
          <Link
            href="/patient/chat"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Start AI Consultation
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {allItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 p-5 rounded-xl bg-white border border-[var(--color-pale-mint)] hover:shadow-[0_4px_16px_rgba(15,44,43,0.08)] transition-all"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[var(--color-pale-mint)] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[var(--color-deep-teal)]" />
                </div>
                <div className="min-w-0">
                  <div className="font-heading font-bold text-[var(--color-deep-teal)] text-sm">
                    {item.specialtyLabel}
                  </div>
                  <div className="text-xs text-[var(--color-shadow-navy)]/70 truncate">
                    {item.chiefComplaint}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10px] text-[var(--color-shadow-navy)]/50">
                    <span className="font-mono">{item.prescriptionNo}</span>
                    <span>Pain {item.painLevel}/10</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(item.createdAt).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  item.source === "account"
                    ? downloadDbPrescription(item.id, item.prescriptionNo)
                    : downloadFromApi((item as { local: SavedPrescription }).local)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--color-deep-teal)] text-white text-xs font-semibold hover:bg-[var(--color-soft-teal)] transition-colors shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 p-5 rounded-xl bg-[var(--color-pale-mint)]/30 border border-[var(--color-pale-mint)]">
        <p className="text-xs text-[var(--color-shadow-navy)]/60">
          ⚠️ These PDFs contain AI-generated educational exercise guidance only — not medical prescriptions or medication orders. Always verify with a qualified physiotherapist before starting treatment.
        </p>
        <Link
          href="/patient/chat"
          className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[var(--color-deep-teal)] hover:underline"
        >
          Get a new prescription <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

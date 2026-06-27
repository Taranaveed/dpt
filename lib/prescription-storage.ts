import type { PatientPerforma } from "./chat-performa";
import type { SpecialtySlug } from "./chat-prompts";

export interface SavedPrescription {
  id: string;
  prescriptionNo: string;
  specialty: SpecialtySlug;
  specialtyLabel: string;
  chiefComplaint: string;
  painLevel: number;
  treatmentPlan: string;
  performa: PatientPerforma;
  createdAt: string;
  messageId?: string;
}

const STORAGE_KEY = "yrp-prescriptions";

export function loadLocalPrescriptions(): SavedPrescription[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as SavedPrescription[];
  } catch {
    return [];
  }
}

export function saveLocalPrescription(prescription: SavedPrescription) {
  const existing = loadLocalPrescriptions().filter((p) => p.messageId !== prescription.messageId);
  existing.unshift(prescription);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(0, 30)));
}

export function getLocalPrescription(id: string): SavedPrescription | undefined {
  return loadLocalPrescriptions().find((p) => p.id === id);
}

export function getLocalPrescriptionByMessageId(messageId: string): SavedPrescription | undefined {
  return loadLocalPrescriptions().find((p) => p.messageId === messageId);
}

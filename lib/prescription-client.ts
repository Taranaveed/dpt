import type { PatientPerforma } from "./chat-performa";
import type { SpecialtySlug } from "./chat-prompts";
import { downloadPdfBlob } from "./generate-prescription-pdf";
import { saveLocalPrescription, type SavedPrescription } from "./prescription-storage";

interface SavePrescriptionInput {
  treatmentPlan: string;
  performa: PatientPerforma;
  specialty: SpecialtySlug;
  specialtyLabel: string;
  messageId: string;
  autoDownload?: boolean;
}

export async function saveAndDownloadPrescription(
  input: SavePrescriptionInput
): Promise<{ prescriptionNo: string; id: string } | null> {
  try {
    const res = await fetch("/api/prescriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        treatmentPlan: input.treatmentPlan,
        performa: input.performa,
        specialty: input.specialty,
        specialtyLabel: input.specialtyLabel,
        save: true,
      }),
    });

    if (!res.ok) return null;

    const prescriptionNo = res.headers.get("X-Prescription-No") || "YRP-prescription";
    const savedId = res.headers.get("X-Prescription-Id") || `local-${Date.now()}`;
    const blob = await res.blob();

    const record: SavedPrescription = {
      id: savedId,
      prescriptionNo,
      specialty: input.specialty,
      specialtyLabel: input.specialtyLabel,
      chiefComplaint: input.performa.mainComplaint,
      painLevel: input.performa.painLevel,
      treatmentPlan: input.treatmentPlan,
      performa: input.performa,
      createdAt: new Date().toISOString(),
      messageId: input.messageId,
    };

    saveLocalPrescription(record);

    if (input.autoDownload) {
      downloadPdfBlob(blob, `${prescriptionNo}.pdf`);
    }

    return { prescriptionNo, id: savedId };
  } catch {
    return null;
  }
}

export async function redownloadPrescription(prescription: SavedPrescription) {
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
  downloadPdfBlob(blob, `${prescription.prescriptionNo}.pdf`);
}

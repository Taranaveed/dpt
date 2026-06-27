import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { generatePrescriptionPdf } from "@/lib/generate-prescription-pdf";
import type { PatientPerforma } from "@/lib/chat-performa";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  try {
    const prescription = await db.aiPrescription.findUnique({
      where: { id: params.id },
    });

    if (!prescription) {
      return NextResponse.json({ error: "Prescription not found" }, { status: 404 });
    }

    if (prescription.userId && prescription.userId !== session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pdfBuffer = generatePrescriptionPdf({
      prescriptionNo: prescription.prescriptionNo,
      specialtyLabel: prescription.specialtyLabel,
      treatmentPlan: prescription.treatmentPlan,
      performa: prescription.performa as unknown as PatientPerforma,
      patientName: session?.user?.name || undefined,
      createdAt: prescription.createdAt,
    });

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${prescription.prescriptionNo}.pdf"`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

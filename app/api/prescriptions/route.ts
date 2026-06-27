import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { generatePrescriptionPdf, generatePrescriptionNo } from "@/lib/generate-prescription-pdf";
import type { PatientPerforma } from "@/lib/chat-performa";
import type { SpecialtySlug } from "@/lib/chat-prompts";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      treatmentPlan,
      performa,
      specialty,
      specialtyLabel,
      prescriptionNo: existingNo,
      patientName,
      save = true,
    } = body as {
      treatmentPlan: string;
      performa: PatientPerforma;
      specialty: SpecialtySlug;
      specialtyLabel: string;
      prescriptionNo?: string;
      patientName?: string;
      save?: boolean;
    };

    if (!treatmentPlan?.trim() || !performa || !specialty || !specialtyLabel) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const prescriptionNo = existingNo || generatePrescriptionNo();
    const session = await getServerSession(authOptions);

    let savedId: string | null = null;

    if (save) {
      try {
        const record = await db.aiPrescription.create({
          data: {
            userId: session?.user?.id ?? null,
            prescriptionNo,
            specialty,
            specialtyLabel,
            chiefComplaint: performa.mainComplaint,
            painLevel: performa.painLevel,
            performa: performa as object,
            treatmentPlan,
          },
        });
        savedId = record.id;
      } catch {
        // DB unavailable — still generate PDF
      }
    }

    const pdfBuffer = generatePrescriptionPdf({
      prescriptionNo,
      specialtyLabel,
      treatmentPlan,
      performa,
      patientName: patientName || session?.user?.name || undefined,
    });

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${prescriptionNo}.pdf"`,
        "X-Prescription-No": prescriptionNo,
        ...(savedId ? { "X-Prescription-Id": savedId } : {}),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate prescription PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const prescriptions = await db.aiPrescription.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        prescriptionNo: true,
        specialty: true,
        specialtyLabel: true,
        chiefComplaint: true,
        painLevel: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ prescriptions });
  } catch {
    return NextResponse.json({ prescriptions: [] });
  }
}

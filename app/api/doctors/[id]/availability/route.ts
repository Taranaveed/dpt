import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateAvailableSlots } from "@/lib/availability";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(req.url);
  const days = Math.min(Number(searchParams.get("days") ?? 14), 30);

  try {
    const profile = await db.doctorProfile.findFirst({
      where: { id: params.id, isVerified: true },
      include: {
        slots: { orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] },
        appointments: {
          where: {
            status: { in: ["PENDING", "CONFIRMED"] },
            startTime: { gte: new Date() },
          },
          select: { startTime: true, endTime: true },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const slots = generateAvailableSlots(
      profile.slots.map((s) => ({
        id: s.id,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
      profile.appointments,
      days
    );

    return NextResponse.json({ slots });
  } catch (error) {
    console.error("Availability error:", error);
    return NextResponse.json({ error: "Failed to load availability" }, { status: 500 });
  }
}

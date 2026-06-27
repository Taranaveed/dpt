import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAppointmentCheckout } from "@/lib/appointment-checkout";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { doctorId, startTime, endTime, type, notes, address } = await req.json();

  if (!doctorId || !startTime || !endTime || !type) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (type === "HOME_VISIT" && !address?.trim()) {
    return NextResponse.json({ error: "Home visit address is required" }, { status: 400 });
  }

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) {
    return NextResponse.json({ error: "Invalid appointment time" }, { status: 400 });
  }

  if (start <= new Date()) {
    return NextResponse.json({ error: "Appointment must be in the future" }, { status: 400 });
  }

  try {
    const doctor = await db.doctorProfile.findFirst({
      where: { id: doctorId, isVerified: true },
      include: { user: true },
    });

    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    if (type === "HOME_VISIT" && !doctor.homeVisits) {
      return NextResponse.json({ error: "This doctor does not offer home visits" }, { status: 400 });
    }

    const conflict = await db.appointment.findFirst({
      where: {
        doctorId,
        status: { in: ["PENDING", "CONFIRMED"] },
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });

    if (conflict) {
      return NextResponse.json({ error: "This time slot is no longer available" }, { status: 409 });
    }

    const fee =
      type === "HOME_VISIT" ? (doctor.homeVisitFee ?? doctor.consultFee) : doctor.consultFee;

    const appointment = await db.appointment.create({
      data: {
        patientId: session.user.id,
        doctorId,
        type,
        startTime: start,
        endTime: end,
        notes: notes?.trim() || null,
        address: type === "HOME_VISIT" ? address.trim() : null,
        status: process.env.STRIPE_SECRET_KEY ? "PENDING" : "CONFIRMED",
      },
    });

    const formattedDate = start.toLocaleDateString("en-PK", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

    await db.notification.createMany({
      data: [
        {
          userId: session.user.id,
          type: "BOOKING_RECEIVED",
          title: "Booking Confirmed",
          message: `Your consultation with ${doctor.user.name} is scheduled for ${formattedDate}.`,
          link: "/patient/appointments",
        },
        {
          userId: doctor.userId,
          type: "BOOKING_RECEIVED",
          title: "New Booking",
          message: `A new ${type === "ONLINE" ? "online" : "home visit"} consultation has been booked for ${formattedDate}.`,
          link: "/doctor/appointments",
        },
      ],
    });

    if (process.env.STRIPE_SECRET_KEY && fee > 0) {
      const checkoutUrl = await createAppointmentCheckout({
        appointmentId: appointment.id,
        doctorName: doctor.user.name,
        fee,
        currency: doctor.currency,
        patientEmail: session.user.email ?? undefined,
      });

      if (checkoutUrl) {
        return NextResponse.json({ appointment, checkoutUrl }, { status: 201 });
      }
    }

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    console.error("Appointment booking error:", error);
    return NextResponse.json({ error: "Failed to create appointment" }, { status: 500 });
  }
}

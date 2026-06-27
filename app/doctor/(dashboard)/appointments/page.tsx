import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import AppointmentsList from "@/components/shared/AppointmentsList";

export default async function DoctorAppointmentsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const profile = await db.doctorProfile.findUnique({
    where: { userId: session.user.id },
  });

  const appointments = profile
    ? await db.appointment.findMany({
        where: { doctorId: profile.id },
        include: { patient: true },
        orderBy: { startTime: "desc" },
      })
    : [];

  type ApptWithPatient = typeof appointments[0];

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl">
          My Appointments
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mt-1">
          Manage your upcoming and past patient consultations.
        </p>
      </div>
      <AppointmentsList
        appointments={appointments.map((a: ApptWithPatient) => ({
          id: a.id,
          otherPartyName: a.patient.name,
          type: a.type,
          status: a.status,
          startTime: a.startTime.toISOString(),
          endTime: a.endTime.toISOString(),
          roomUrl: a.roomUrl,
          notes: a.notes,
        }))}
        role="doctor"
      />
    </div>
  );
}

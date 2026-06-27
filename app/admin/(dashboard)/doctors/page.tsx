import { db } from "@/lib/db";
import AdminDoctorsClient from "@/components/admin/AdminDoctorsClient";

export default async function AdminDoctorsPage() {
  const pendingDoctors = await db.doctorProfile.findMany({
    where: { isPending: true, isVerified: false },
    include: { user: true, slots: true },
    orderBy: { id: "desc" },
  });

  const verifiedDoctors = await db.doctorProfile.findMany({
    where: { isVerified: true },
    include: { user: true },
    orderBy: { id: "desc" },
    take: 50,
  });

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl">
          Doctor Verification
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mt-1">
          Review applications and approve doctors to appear on Find a Specialist.
        </p>
      </div>
      <AdminDoctorsClient
        pendingDoctors={pendingDoctors.map((d) => ({
          id: d.id,
          name: d.user.name,
          email: d.user.email,
          licenseNumber: d.licenseNumber,
          specialties: d.specialties,
          languages: d.languages,
          yearsExp: d.yearsExp,
          bio: d.bio,
          city: d.city,
          country: d.country,
          consultFee: d.consultFee,
          currency: d.currency,
          homeVisits: d.homeVisits,
          slotCount: d.slots.length,
        }))}
        verifiedDoctors={verifiedDoctors.map((d) => ({
          id: d.id,
          name: d.user.name,
          email: d.user.email,
          specialties: d.specialties,
          rating: d.rating,
          totalReviews: d.totalReviews,
        }))}
      />
    </div>
  );
}

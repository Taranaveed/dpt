import { db } from "@/lib/db";
import FeaturedDoctorsClient from "@/components/home/FeaturedDoctorsClient";

export default async function FeaturedDoctors() {
  let doctors: Awaited<
    ReturnType<typeof db.doctorProfile.findMany<{ include: { user: true } }>>
  > = [];
  try {
    doctors = await db.doctorProfile.findMany({
      where: { isVerified: true },
      include: { user: true },
      orderBy: { rating: "desc" },
      take: 3,
    });
  } catch {
    // DB unavailable
  }

  const serialized = doctors.map((d) => ({
    id: d.id,
    name: d.user.name,
    specialty: d.specialties[0] ?? "Physiotherapy",
    rating: d.rating,
    totalReviews: d.totalReviews,
    city: d.city,
    country: d.country,
    consultFee: d.consultFee,
    currency: d.currency,
    languages: d.languages,
  }));

  return <FeaturedDoctorsClient doctors={serialized} />;
}

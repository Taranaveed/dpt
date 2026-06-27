import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { db } from "@/lib/db";
import ConsultClient from "@/components/patient/ConsultClient";

export default async function ConsultPage() {
  let doctors: Awaited<
    ReturnType<typeof db.doctorProfile.findMany<{ include: { user: true } }>>
  > = [];
  try {
    doctors = await db.doctorProfile.findMany({
      where: { isVerified: true },
      include: { user: true },
      orderBy: { rating: "desc" },
    });
  } catch {
    // DB not available
  }

  const serialized = doctors.map((d) => ({
    id: d.id,
    name: d.user.name,
    image: d.profilePhoto ?? d.user.image,
    specialties: d.specialties,
    languages: d.languages,
    consultFee: d.consultFee,
    currency: d.currency,
    rating: d.rating,
    totalReviews: d.totalReviews,
    yearsExp: d.yearsExp,
    bio: d.bio,
    city: d.city,
    country: d.country,
    homeVisits: d.homeVisits,
    homeVisitFee: d.homeVisitFee,
  }));

  return (
    <>
      <Header />
      <ConsultClient doctors={serialized} />
      <Footer />
    </>
  );
}

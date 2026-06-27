import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import PhysioFinderClient from "@/components/patient/PhysioFinderClient";
import { db } from "@/lib/db";
import { resolveDoctorCoordinates } from "@/lib/geocoding";

export default async function PhysioFinderPage() {
  let physios: Awaited<
    ReturnType<typeof db.doctorProfile.findMany<{ include: { user: true } }>>
  > = [];
  try {
    physios = await db.doctorProfile.findMany({
      where: { isVerified: true, homeVisits: true },
      include: { user: true },
      orderBy: { rating: "desc" },
    });
  } catch {
    // DB not available
  }

  const serialized = await Promise.all(
    physios.map(async (p) => {
      const coords = await resolveDoctorCoordinates({
        latitude: p.latitude,
        longitude: p.longitude,
        address: p.address,
        city: p.city,
        country: p.country,
      });

      return {
        id: p.id,
        name: p.user.name,
        image: p.profilePhoto ?? p.user.image,
        specialties: p.specialties,
        languages: p.languages,
        homeVisitFee: p.homeVisitFee,
        currency: p.currency,
        rating: p.rating,
        totalReviews: p.totalReviews,
        city: p.city,
        country: p.country,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        coverageRadius: p.coverageRadius,
      };
    })
  );

  return (
    <>
      <Header />
      <PhysioFinderClient physios={serialized} />
      <Footer />
    </>
  );
}

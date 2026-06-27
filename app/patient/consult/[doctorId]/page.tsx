import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import BookingClient from "@/components/patient/BookingClient";
import { Star, MapPin, BadgeCheck, Clock, Globe } from "lucide-react";

export default async function DoctorDetailPage({ params }: { params: { doctorId: string } }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let profile: any = null;

  try {
    profile = await db.doctorProfile.findFirst({
      where: { id: params.doctorId, isVerified: true },
      include: { user: true },
    });
  } catch {
    notFound();
  }

  if (!profile) notFound();

  let reviews: { id: string; rating: number; comment: string | null; patient: { name: string } }[] =
    [];
  try {
    reviews = await db.review.findMany({
      where: { appointment: { doctorId: profile.id } },
      include: { patient: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    });
  } catch {
    // ignore if DB not ready
  }

  return (
    <>
      <Header />
      <main className="bg-[var(--color-cream)] min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <DoctorProfileCard
                name={profile.user.name}
                specialties={profile.specialties}
                rating={profile.rating}
                totalReviews={profile.totalReviews}
                city={profile.city}
                country={profile.country}
                yearsExp={profile.yearsExp}
                languages={profile.languages}
                bio={profile.bio}
              />
              {reviews.length > 0 && (
                <ReviewsSection
                  reviews={reviews.map((r) => ({
                    id: r.id,
                    patientName: r.patient.name,
                    rating: r.rating,
                    comment: r.comment ?? "",
                  }))}
                />
              )}
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-6">
                <BookingClient
                  doctorId={profile.id}
                  doctorName={profile.user.name}
                  consultFee={profile.consultFee}
                  currency={profile.currency}
                  homeVisits={profile.homeVisits}
                  homeVisitFee={profile.homeVisitFee}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function DoctorProfileCard({
  name,
  specialties,
  rating,
  totalReviews,
  city,
  country,
  yearsExp,
  languages,
  bio,
}: {
  name: string;
  specialties: string[];
  rating: number | null;
  totalReviews: number;
  city: string | null;
  country: string | null;
  yearsExp: number;
  languages: string[];
  bio: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-[var(--color-pale-mint)] p-6 shadow-[0_2px_12px_rgba(15,44,43,0.06)]">
      <div className="flex items-start gap-5">
        <div className="w-24 h-24 rounded-full bg-[var(--color-pale-mint)] flex items-center justify-center font-heading font-bold text-[var(--color-deep-teal)] text-3xl shrink-0">
          {name.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-2xl">{name}</h1>
            <BadgeCheck className="w-6 h-6 text-[var(--color-success)]" />
          </div>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {specialties.map((s) => (
              <span
                key={s}
                className="px-3 py-1 rounded-full bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs font-semibold"
              >
                {s}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-[var(--color-shadow-navy)]/70">
            {rating && (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="font-semibold">{rating}</span>
                <span>({totalReviews} reviews)</span>
              </div>
            )}
            {(city || country) && (
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {[city, country].filter(Boolean).join(", ")}
              </div>
            )}
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {yearsExp} years experience
            </div>
            <div className="flex items-center gap-1">
              <Globe className="w-4 h-4" />
              {languages.join(", ")}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 pt-5 border-t border-[var(--color-pale-mint)]">
        <h3 className="font-heading font-bold text-[var(--color-deep-teal)] mb-2">About</h3>
        <p className="text-sm text-[var(--color-shadow-navy)]/80 leading-relaxed">{bio}</p>
      </div>
    </div>
  );
}

function ReviewsSection({
  reviews,
}: {
  reviews: { id: string; patientName: string; rating: number; comment: string }[];
}) {
  return (
    <div className="bg-white rounded-2xl border border-[var(--color-pale-mint)] p-6">
      <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-5">
        Patient Reviews
      </h3>
      <div className="space-y-4">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="pb-4 border-b border-[var(--color-pale-mint)] last:border-0 last:pb-0"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-[var(--color-shadow-navy)] text-sm">
                {review.patientName}
              </span>
              <div className="flex gap-0.5">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                ))}
              </div>
            </div>
            {review.comment && (
              <p className="text-sm text-[var(--color-shadow-navy)]/70 italic">
                &ldquo;{review.comment}&rdquo;
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

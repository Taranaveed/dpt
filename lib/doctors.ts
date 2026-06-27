export type DoctorListItem = {
  id: string;
  name: string;
  image: string | null;
  specialties: string[];
  languages: string[];
  consultFee: number;
  currency: string;
  rating: number | null;
  totalReviews: number;
  yearsExp: number;
  bio: string;
  city: string | null;
  country: string | null;
  homeVisits: boolean;
  homeVisitFee: number | null;
};

export const SPECIALTY_FILTERS = [
  "All",
  "Neurology",
  "Musculoskeletal",
  "MSK",
  "Gynaecological",
  "Paediatric",
  "Sports",
  "Post-surgical",
  "Cardiopulmonary",
] as const;

export const LANGUAGE_FILTERS = [
  "All",
  "English",
  "Urdu",
  "Hindi",
  "Arabic",
  "Bengali",
  "Punjabi",
] as const;

export type SortOption = "rating" | "fee_low" | "fee_high" | "experience";

export function matchesSpecialty(doctorSpecialties: string[], filter: string): boolean {
  if (filter === "All") return true;
  const f = filter.toLowerCase();
  return doctorSpecialties.some(
    (s) => s.toLowerCase().includes(f) || (f === "msk" && s.toLowerCase().includes("musculoskeletal"))
  );
}

export function sortDoctors(doctors: DoctorListItem[], sort: SortOption): DoctorListItem[] {
  const copy = [...doctors];
  switch (sort) {
    case "fee_low":
      return copy.sort((a, b) => a.consultFee - b.consultFee);
    case "fee_high":
      return copy.sort((a, b) => b.consultFee - a.consultFee);
    case "experience":
      return copy.sort((a, b) => b.yearsExp - a.yearsExp);
    case "rating":
    default:
      return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  }
}

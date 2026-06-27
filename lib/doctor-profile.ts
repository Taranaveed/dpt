import { z } from "zod";
import { db } from "@/lib/db";

export const DoctorProfileSchema = z.object({
  licenseNumber: z.string().trim().min(3, "License number is required"),
  specialties: z.array(z.string()).min(1, "Select at least one specialty"),
  bio: z.string().trim().min(20, "Bio must be at least 20 characters"),
  yearsExp: z.number().min(0).max(50),
  languages: z.array(z.string()).min(1, "Select at least one language"),
  consultFee: z.number().min(1, "Consultation fee must be at least 1"),
  currency: z.string(),
  homeVisits: z.boolean(),
  homeVisitFee: z.number().nullable().optional(),
  coverageRadius: z.number().nullable().optional(),
  city: z.string().trim().min(1, "City is required"),
  country: z.string().trim().min(1, "Country is required"),
  address: z.string().optional(),
  slots: z
    .array(
      z.object({
        dayOfWeek: z.number().min(0).max(6),
        startTime: z.string(),
        endTime: z.string(),
      })
    )
    .min(1, "Add at least one weekly availability slot"),
});

export type DoctorProfileInput = z.infer<typeof DoctorProfileSchema>;

export function parseDoctorProfile(body: unknown) {
  return DoctorProfileSchema.safeParse(body);
}

export async function notifyAdminsOfDoctorSubmission(doctorName: string) {
  const admins = await db.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true },
  });

  if (admins.length === 0) return;

  await db.notification.createMany({
    data: admins.map((admin) => ({
      userId: admin.id,
      type: "GENERAL" as const,
      title: "New doctor application",
      message: `${doctorName} submitted their profile for verification.`,
      link: "/admin/doctors",
    })),
  });
}

export async function notifyDoctorOfSubmission(doctorUserId: string) {
  await db.notification.create({
    data: {
      userId: doctorUserId,
      type: "GENERAL",
      title: "Profile submitted",
      message:
        "Your profile has been submitted for review. We'll notify you once it's approved.",
      link: "/doctor/profile",
    },
  });
}

export type VerificationStatus = "none" | "pending" | "verified" | "rejected";

export function getVerificationStatus(profile: {
  isVerified: boolean;
  isPending: boolean;
  rejectionReason: string | null;
} | null): VerificationStatus {
  if (!profile) return "none";
  if (profile.isVerified) return "verified";
  if (profile.isPending) return "pending";
  if (profile.rejectionReason) return "rejected";
  return "none";
}

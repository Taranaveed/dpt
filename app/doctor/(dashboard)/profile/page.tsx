import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import DoctorProfileForm from "@/components/doctor/DoctorProfileForm";
import { getVerificationStatus } from "@/lib/doctor-profile";
import { BadgeCheck, AlertCircle, Clock, XCircle } from "lucide-react";

export default async function DoctorProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { doctorProfile: { include: { slots: true } } },
  });

  const profile = user?.doctorProfile ?? null;
  const status = getVerificationStatus(profile);

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl">
          Professional Profile
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mt-1">
          {status === "verified"
            ? "Update your listing details, fees, and availability."
            : "Complete your profile and submit it for admin verification to appear on Find a Specialist."}
        </p>
      </div>

      {status === "none" && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-[var(--color-pale-mint)]/50 border border-[var(--color-pale-mint)]">
          <AlertCircle className="w-5 h-5 text-[var(--color-deep-teal)] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-[var(--color-deep-teal)] text-sm">Complete your application</p>
            <p className="text-[var(--color-shadow-navy)]/70 text-sm mt-0.5">
              Fill in your credentials, specialties, fees, and at least one availability slot, then
              submit for review.
            </p>
          </div>
        </div>
      )}

      {status === "pending" && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
          <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800 text-sm">Under admin review</p>
            <p className="text-amber-700 text-sm mt-0.5">
              Your profile has been submitted. Our team will verify your credentials within 2–3
              business days. You can still update and resubmit if needed.
            </p>
          </div>
        </div>
      )}

      {status === "rejected" && profile?.rejectionReason && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
          <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-800 text-sm">Profile not approved</p>
            <p className="text-red-700 text-sm mt-0.5">{profile.rejectionReason}</p>
            <p className="text-red-600 text-sm mt-2">
              Update the details below and submit again for review.
            </p>
          </div>
        </div>
      )}

      {status === "verified" && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
          <BadgeCheck className="w-5 h-5 text-[var(--color-success)] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-green-800 text-sm">Verified & listed</p>
            <p className="text-green-700 text-sm mt-0.5">
              Your profile is live on Find a Specialist. Patients can book you now.
            </p>
          </div>
        </div>
      )}

      <DoctorProfileForm existingProfile={profile} verificationStatus={status} />
    </div>
  );
}

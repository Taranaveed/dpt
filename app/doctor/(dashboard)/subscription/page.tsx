import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import SubscriptionClient from "@/components/doctor/SubscriptionClient";

export default async function SubscriptionPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const profile = await db.doctorProfile.findUnique({
    where: { userId: session.user.id },
  });

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-3xl">
          Subscription
        </h1>
        <p className="text-[var(--color-shadow-navy)]/60 mt-1">
          Manage your subscription plan and billing.
        </p>
      </div>
      <SubscriptionClient
        currentPlan={profile?.subscriptionPlan ?? null}
        subscriptionStatus={profile?.subscriptionStatus ?? null}
        subscriptionEnds={profile?.subscriptionEnds?.toISOString() ?? null}
      />
    </div>
  );
}

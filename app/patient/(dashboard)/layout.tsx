import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardSidebar from "@/components/shared/DashboardSidebar";

export default async function PatientDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "PATIENT") {
    redirect("/auth/login");
  }

  return (
    <div className="flex min-h-screen bg-[var(--color-cream)]">
      <DashboardSidebar role="PATIENT" />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}

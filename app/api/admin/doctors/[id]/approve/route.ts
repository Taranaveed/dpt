import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const profile = await db.doctorProfile.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    if (profile.isVerified) {
      return NextResponse.json({ error: "Doctor is already verified" }, { status: 400 });
    }

    if (!profile.isPending) {
      return NextResponse.json(
        { error: "This application is not awaiting review" },
        { status: 400 }
      );
    }

    await db.doctorProfile.update({
      where: { id: params.id },
      data: { isVerified: true, isPending: false, rejectionReason: null },
    });

    await db.notification.create({
      data: {
        userId: profile.userId,
        type: "ACCOUNT_APPROVED",
        title: "Account Verified",
        message:
          "Congratulations! Your physiotherapist profile has been verified. You are now listed on Find a Specialist.",
        link: "/doctor/dashboard",
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to approve doctor" }, { status: 500 });
  }
}

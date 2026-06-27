import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { reason } = await req.json().catch(() => ({ reason: null }));

  try {
    const profile = await db.doctorProfile.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    if (profile.isVerified) {
      return NextResponse.json({ error: "Cannot reject a verified doctor here" }, { status: 400 });
    }

    if (!profile.isPending) {
      return NextResponse.json(
        { error: "This application is not awaiting review" },
        { status: 400 }
      );
    }

    const rejectionReason =
      typeof reason === "string" && reason.trim()
        ? reason.trim()
        : "Your credentials could not be verified at this time.";

    await db.doctorProfile.update({
      where: { id: params.id },
      data: {
        isVerified: false,
        isPending: false,
        rejectionReason,
      },
    });

    await db.notification.create({
      data: {
        userId: profile.userId,
        type: "ACCOUNT_REJECTED",
        title: "Profile Review Update",
        message: `Your profile could not be verified. Reason: ${rejectionReason}. Please update your profile and resubmit.`,
        link: "/doctor/profile",
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to reject doctor" }, { status: 500 });
  }
}

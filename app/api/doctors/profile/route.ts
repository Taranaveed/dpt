import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  parseDoctorProfile,
  notifyAdminsOfDoctorSubmission,
  notifyDoctorOfSubmission,
  type DoctorProfileInput,
} from "@/lib/doctor-profile";
import { geocodeAddress } from "@/lib/geocoding";

function buildProfileData(data: DoctorProfileInput) {
  const { slots, ...profileData } = data;
  return {
    profileFields: {
      licenseNumber: profileData.licenseNumber,
      specialties: profileData.specialties,
      bio: profileData.bio,
      yearsExp: profileData.yearsExp,
      languages: profileData.languages,
      consultFee: profileData.consultFee,
      currency: profileData.currency,
      homeVisits: profileData.homeVisits,
      homeVisitFee: profileData.homeVisitFee || null,
      coverageRadius: profileData.coverageRadius || null,
      city: profileData.city,
      country: profileData.country,
      address: profileData.address || null,
    },
    slots: slots.map((s) => ({
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
    })),
  };
}

async function withGeocodedCoordinates(profileFields: ReturnType<typeof buildProfileData>["profileFields"]) {
  const coords = await geocodeAddress({
    address: profileFields.address,
    city: profileFields.city,
    country: profileFields.country,
  });

  return {
    ...profileFields,
    latitude: coords?.lat ?? null,
    longitude: coords?.lng ?? null,
  };
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const existing = await db.doctorProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Profile already exists. Save changes to update it." },
        { status: 409 }
      );
    }

    const body = await req.json();
    const parsed = parseDoctorProfile(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const { profileFields, slots } = buildProfileData(parsed.data);
    const profileData = await withGeocodedCoordinates(profileFields);

    const profile = await db.doctorProfile.create({
      data: {
        userId: session.user.id,
        ...profileData,
        isVerified: false,
        isPending: true,
        rejectionReason: null,
        slots: { create: slots },
      },
    });

    await Promise.all([
      notifyAdminsOfDoctorSubmission(session.user.name ?? "A doctor"),
      notifyDoctorOfSubmission(session.user.id),
    ]);

    return NextResponse.json(profile, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to submit profile" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const existing = await db.doctorProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = parseDoctorProfile(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const { profileFields, slots } = buildProfileData(parsed.data);
    const profileData = await withGeocodedCoordinates(profileFields);
    const wasRejected = Boolean(existing.rejectionReason) && !existing.isVerified;

    await db.availabilitySlot.deleteMany({ where: { doctorId: existing.id } });

    const profile = await db.doctorProfile.update({
      where: { userId: session.user.id },
      data: {
        ...profileData,
        ...(existing.isVerified
          ? {}
          : {
              isPending: true,
              isVerified: false,
              rejectionReason: null,
            }),
        slots: { create: slots },
      },
    });

    if (!existing.isVerified) {
      await Promise.all([
        notifyAdminsOfDoctorSubmission(session.user.name ?? "A doctor"),
        notifyDoctorOfSubmission(session.user.id),
      ]);
    }

    return NextResponse.json({ ...profile, resubmitted: wasRejected || !existing.isVerified });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

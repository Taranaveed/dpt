import type { SpecialtySlug } from "./chat-prompts";

export interface RedFlagScreening {
  numbnessTingling: boolean;
  bowelBladderChanges: boolean;
  nightPain: boolean;
  unexplainedWeightLoss: boolean;
  fever: boolean;
}

export interface PatientPerforma {
  // Step 1 — About you
  age: string;
  gender: "" | "male" | "female" | "other" | "prefer_not_say";
  activityLevel: "" | "sedentary" | "light" | "moderate" | "active" | "athlete";

  // Step 2 — Your condition
  mainComplaint: string;
  affectedArea: string;
  duration: string;
  painLevel: number;
  painType: string[];
  onset: "" | "sudden" | "gradual";
  aggravatingFactors: string;
  relievingFactors: string;
  dailyImpact: string;

  // Step 3 — Background & goals
  previousInjuries: string;
  surgeries: string;
  medicalConditions: string;
  currentTreatment: string;
  goals: string;

  // Safety screening
  redFlags: RedFlagScreening;

  // Specialty-specific (optional fields)
  specialtyFields: Record<string, string>;
}

export const EMPTY_PERFORMA: PatientPerforma = {
  age: "",
  gender: "",
  activityLevel: "",
  mainComplaint: "",
  affectedArea: "",
  duration: "",
  painLevel: 5,
  painType: [],
  onset: "",
  aggravatingFactors: "",
  relievingFactors: "",
  dailyImpact: "",
  previousInjuries: "",
  surgeries: "",
  medicalConditions: "",
  currentTreatment: "",
  goals: "",
  redFlags: {
    numbnessTingling: false,
    bowelBladderChanges: false,
    nightPain: false,
    unexplainedWeightLoss: false,
    fever: false,
  },
  specialtyFields: {},
};

export interface PerformaField {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "textarea" | "select";
  options?: { value: string; label: string }[];
  required?: boolean;
}

export const SPECIALTY_PERFORMA_FIELDS: Record<SpecialtySlug, PerformaField[]> = {
  general: [],
  neuro: [
    { key: "diagnosis", label: "Known diagnosis (if any)", placeholder: "e.g. Stroke, Parkinson's, MS" },
    { key: "sideAffected", label: "Side affected", type: "select", options: [
      { value: "left", label: "Left" }, { value: "right", label: "Right" }, { value: "both", label: "Both" }, { value: "na", label: "Not applicable" },
    ]},
    { key: "mobilityAid", label: "Mobility aid used", placeholder: "e.g. Walker, cane, wheelchair, none" },
    { key: "fallsLast3Months", label: "Falls in last 3 months", placeholder: "Number of falls, or none" },
    { key: "balanceIssues", label: "Balance / coordination issues", placeholder: "Describe dizziness, unsteadiness, etc." },
  ],
  gynaec: [
    { key: "status", label: "Current status", type: "select", required: true, options: [
      { value: "pregnant", label: "Pregnant" }, { value: "postpartum", label: "Postpartum" }, { value: "neither", label: "Neither" },
    ]},
    { key: "weeksMonths", label: "Weeks pregnant / months postpartum", placeholder: "e.g. 24 weeks / 8 weeks postpartum" },
    { key: "deliveryType", label: "Delivery type (if postpartum)", type: "select", options: [
      { value: "vaginal", label: "Vaginal" }, { value: "csection", label: "C-section" }, { value: "na", label: "Not applicable" },
    ]},
    { key: "pelvicSymptoms", label: "Pelvic / urinary symptoms", placeholder: "Leakage, pressure, pain, diastasis, etc." },
  ],
  paeds: [
    { key: "childAge", label: "Child's age", placeholder: "e.g. 3 years", required: true },
    { key: "parentName", label: "Your name (parent/caregiver)", placeholder: "Optional" },
    { key: "diagnosis", label: "Known diagnosis (if any)", placeholder: "e.g. Cerebral palsy, developmental delay" },
    { key: "developmentalConcerns", label: "Main developmental / movement concerns", placeholder: "Not walking, toe walking, flat feet, etc.", required: true },
  ],
  msk: [
    { key: "jointStiffness", label: "Morning stiffness", placeholder: "Duration, which joints" },
    { key: "swelling", label: "Swelling or redness", placeholder: "When and where" },
    { key: "clickingLocking", label: "Clicking, locking, or giving way", placeholder: "Describe if present" },
    { key: "previousEpisodes", label: "Previous episodes of same problem", placeholder: "How often, when last" },
  ],
  sports: [
    { key: "sport", label: "Sport / activity", placeholder: "e.g. Football, running, cricket", required: true },
    { key: "injuryMechanism", label: "How did the injury happen?", placeholder: "Twist, fall, overuse, collision" },
    { key: "whenInjured", label: "When did it happen?", placeholder: "e.g. 3 days ago during match" },
    { key: "stillTraining", label: "Can you still train?", type: "select", options: [
      { value: "yes_full", label: "Yes, fully" }, { value: "yes_modified", label: "Yes, modified" }, { value: "no", label: "No, stopped" },
    ]},
    { key: "competitionGoal", label: "Return-to-sport goal", placeholder: "Training, match, competition date" },
  ],
  postop: [
    { key: "surgeryType", label: "Type of surgery", placeholder: "e.g. Total knee replacement, ACL repair", required: true },
    { key: "weeksPostOp", label: "Weeks since surgery", placeholder: "e.g. 2 weeks", required: true },
    { key: "weightBearing", label: "Weight-bearing status", type: "select", options: [
      { value: "non_weight", label: "Non-weight bearing" }, { value: "partial", label: "Partial weight bearing" }, { value: "full", label: "Full weight bearing" }, { value: "unknown", label: "Not sure" },
    ]},
    { key: "surgeonRestrictions", label: "Surgeon's restrictions", placeholder: "ROM limits, brace, precautions" },
    { key: "woundStatus", label: "Wound / scar status", placeholder: "Healing well, swelling, redness" },
  ],
};

export function getPerformaStorageKey(specialty: SpecialtySlug) {
  return `yrp-performa-${specialty}`;
}

export function normalizePerforma(data: Partial<PatientPerforma> | null | undefined): PatientPerforma {
  if (!data) return { ...EMPTY_PERFORMA, specialtyFields: {}, redFlags: { ...EMPTY_PERFORMA.redFlags } };

  return {
    ...EMPTY_PERFORMA,
    ...data,
    painType: Array.isArray(data.painType) ? data.painType : EMPTY_PERFORMA.painType,
    redFlags: { ...EMPTY_PERFORMA.redFlags, ...(data.redFlags ?? {}) },
    specialtyFields: { ...(data.specialtyFields ?? {}) },
  };
}

export function loadPerforma(specialty: SpecialtySlug): PatientPerforma | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(getPerformaStorageKey(specialty));
    return raw ? normalizePerforma(JSON.parse(raw) as Partial<PatientPerforma>) : null;
  } catch {
    return null;
  }
}

export function savePerforma(specialty: SpecialtySlug, performa: PatientPerforma) {
  sessionStorage.setItem(getPerformaStorageKey(specialty), JSON.stringify(performa));
}

export function clearPerforma(specialty: SpecialtySlug) {
  sessionStorage.removeItem(getPerformaStorageKey(specialty));
}

const PAIN_TYPE_LABELS: Record<string, string> = {
  aching: "Aching",
  sharp: "Sharp",
  burning: "Burning",
  stabbing: "Stabbing",
  throbbing: "Throbbing",
  stiffness: "Stiffness",
  numbness: "Numbness / tingling",
};

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: "Mostly sedentary",
  light: "Light activity",
  moderate: "Moderate activity",
  active: "Very active",
  athlete: "Competitive athlete",
};

export function formatPerformaForAI(
  performa: PatientPerforma,
  specialtyLabel: string,
  specialty: SpecialtySlug
): string {
  const lines: string[] = [
    `=== PATIENT HISTORY PERFORMA (${specialtyLabel}) ===`,
    "The patient has completed this structured intake form. Use ALL details below to tailor exercises and heat/cold therapy. Do NOT re-ask questions already answered unless you need one small clarification.",
    "",
    "--- Personal ---",
    `Age: ${performa.age || "Not provided"}`,
    `Gender: ${performa.gender || "Not provided"}`,
    `Activity level: ${ACTIVITY_LABELS[performa.activityLevel] || performa.activityLevel || "Not provided"}`,
    "",
    "--- Presenting complaint ---",
    `Main complaint: ${performa.mainComplaint}`,
    `Affected area: ${performa.affectedArea}`,
    `Duration: ${performa.duration}`,
    `Pain level: ${performa.painLevel}/10`,
    `Pain type: ${(performa.painType ?? []).map((p) => PAIN_TYPE_LABELS[p] || p).join(", ") || "Not specified"}`,
    `Onset: ${performa.onset || "Not specified"}`,
    `Aggravating factors: ${performa.aggravatingFactors || "None noted"}`,
    `Relieving factors: ${performa.relievingFactors || "None noted"}`,
    `Impact on daily life: ${performa.dailyImpact || "Not specified"}`,
    "",
    "--- Background ---",
    `Previous injuries: ${performa.previousInjuries || "None reported"}`,
    `Surgeries: ${performa.surgeries || "None reported"}`,
    `Medical conditions: ${performa.medicalConditions || "None reported"}`,
    `Current treatment: ${performa.currentTreatment || "None"}`,
    `Patient goals: ${performa.goals || "Not specified"}`,
  ];

  const specialtyEntries = Object.entries(performa.specialtyFields ?? {}).filter(([, v]) => v?.trim());
  if (specialtyEntries.length > 0) {
    const fieldLabels = Object.fromEntries(
      SPECIALTY_PERFORMA_FIELDS[specialty].map((f) => [f.key, f.label])
    );
    lines.push("", "--- Specialty-specific ---");
    for (const [key, value] of specialtyEntries) {
      lines.push(`${fieldLabels[key] || key}: ${value}`);
    }
  }

  const activeRedFlags = Object.entries(performa.redFlags ?? EMPTY_PERFORMA.redFlags)
    .filter(([, v]) => v)
    .map(([k]) => k);
  lines.push("", "--- Safety screening ---");
  if (activeRedFlags.length > 0) {
    lines.push(`RED FLAGS REPORTED: ${activeRedFlags.join(", ")} — assess urgency and advise appropriate care if needed before exercises.`);
  } else {
    lines.push("No red flags reported on screening.");
  }

  lines.push(
    "",
    "INSTRUCTIONS FOR THIS CONVERSATION:",
    "1. Briefly acknowledge the patient's situation (2–3 sentences).",
    "2. Provide a personalised plan: 3–5 named exercises with sets/reps/frequency.",
    "3. Recommend heat OR cold therapy with clear application instructions.",
    "4. Add 1–2 activity modifications relevant to their goals.",
    "5. Only ask follow-up questions if critical information is missing from the performa."
  );

  return lines.join("\n");
}

export function hasActiveRedFlags(performa: PatientPerforma): boolean {
  return Object.values(performa.redFlags).some(Boolean);
}

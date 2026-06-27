"use client";

import { useState } from "react";
import {
  ClipboardList,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  CheckCircle2,
  User,
  Activity,
  Target,
} from "lucide-react";
import type { SpecialtySlug, SpecialtyConfig } from "@/lib/chat-prompts";
import {
  EMPTY_PERFORMA,
  SPECIALTY_PERFORMA_FIELDS,
  hasActiveRedFlags,
  type PatientPerforma,
} from "@/lib/chat-performa";

interface HistoryPerformaProps {
  specialty: SpecialtySlug;
  config: SpecialtyConfig;
  initialData?: PatientPerforma | null;
  onComplete: (performa: PatientPerforma) => void;
  onCancel?: () => void;
}

const STEPS = [
  { id: 1, title: "About you", icon: User },
  { id: 2, title: "Your condition", icon: Activity },
  { id: 3, title: "Background & goals", icon: Target },
];

const PAIN_TYPES = [
  { value: "aching", label: "Aching" },
  { value: "sharp", label: "Sharp" },
  { value: "burning", label: "Burning" },
  { value: "stabbing", label: "Stabbing" },
  { value: "throbbing", label: "Throbbing" },
  { value: "stiffness", label: "Stiffness" },
  { value: "numbness", label: "Numbness / tingling" },
];

const RED_FLAG_ITEMS: { key: keyof PatientPerforma["redFlags"]; label: string; urgent?: boolean }[] = [
  { key: "bowelBladderChanges", label: "Loss of bowel or bladder control", urgent: true },
  { key: "numbnessTingling", label: "Numbness in groin/saddle area or both legs" },
  { key: "nightPain", label: "Severe pain that wakes you at night" },
  { key: "unexplainedWeightLoss", label: "Unexplained weight loss" },
  { key: "fever", label: "Fever with your symptoms" },
];

export default function HistoryPerforma({
  specialty,
  config,
  initialData,
  onComplete,
  onCancel,
}: HistoryPerformaProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<PatientPerforma>(initialData ?? { ...EMPTY_PERFORMA });
  const [errors, setErrors] = useState<string[]>([]);

  const specialtyFields = SPECIALTY_PERFORMA_FIELDS[specialty];

  const update = <K extends keyof PatientPerforma>(key: K, value: PatientPerforma[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateSpecialty = (key: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      specialtyFields: { ...prev.specialtyFields, [key]: value },
    }));
  };

  const togglePainType = (value: string) => {
    setForm((prev) => ({
      ...prev,
      painType: prev.painType.includes(value)
        ? prev.painType.filter((p) => p !== value)
        : [...prev.painType, value],
    }));
  };

  const toggleRedFlag = (key: keyof PatientPerforma["redFlags"]) => {
    setForm((prev) => ({
      ...prev,
      redFlags: { ...prev.redFlags, [key]: !prev.redFlags[key] },
    }));
  };

  const validateStep = (s: number): string[] => {
    const errs: string[] = [];
    if (s === 1) {
      if (!form.age.trim()) errs.push("Please enter your age");
      if (!form.activityLevel) errs.push("Please select your activity level");
    }
    if (s === 2) {
      if (!form.mainComplaint.trim()) errs.push("Please describe your main complaint");
      if (!form.affectedArea.trim()) errs.push("Please specify the affected area");
      if (!form.duration.trim()) errs.push("Please enter how long you've had this problem");
    }
    if (s === 3) {
      if (!form.goals.trim()) errs.push("Please describe what you hope to achieve");
      for (const field of specialtyFields) {
        if (field.required && !form.specialtyFields[field.key]?.trim()) {
          errs.push(`Please fill in: ${field.label}`);
        }
      }
    }
    return errs;
  };

  const next = () => {
    const errs = validateStep(step);
    if (errs.length) {
      setErrors(errs);
      return;
    }
    setErrors([]);
    setStep((s) => Math.min(s + 1, 3));
  };

  const back = () => {
    setErrors([]);
    setStep((s) => Math.max(s - 1, 1));
  };

  const submit = () => {
    const errs = validateStep(3);
    if (errs.length) {
      setErrors(errs);
      return;
    }
    onComplete(form);
  };

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-white border border-[var(--color-pale-mint)] text-sm text-[var(--color-shadow-navy)] placeholder:text-[var(--color-shadow-navy)]/40 focus:outline-none focus:border-[var(--color-soft-teal)] focus:ring-2 focus:ring-[var(--color-soft-teal)]/20";
  const labelClass = "block text-xs font-semibold text-[var(--color-shadow-navy)]/80 mb-1.5";

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-[var(--color-pale-mint)] shadow-[0_2px_16px_rgba(15,44,43,0.08)] overflow-hidden">
      {/* Header */}
      <div className={`px-5 py-4 bg-gradient-to-r ${config.color} border-b border-[var(--color-pale-mint)]`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${config.iconBg} flex items-center justify-center shrink-0`}>
            <ClipboardList className={`w-5 h-5 ${config.textColor}`} />
          </div>
          <div>
            <h2 className={`font-heading font-bold ${config.textColor} text-base`}>
              Patient History Performa
            </h2>
            <p className="text-[var(--color-shadow-navy)]/60 text-xs">
              {config.label} — complete before your AI consultation
            </p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mt-4">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const active = step === s.id;
            const done = step > s.id;
            return (
              <div key={s.id} className="flex items-center gap-2 flex-1">
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--color-deep-teal)] text-white"
                      : done
                        ? "bg-green-100 text-green-700"
                        : "bg-white/60 text-[var(--color-shadow-navy)]/50"
                  }`}
                >
                  {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{s.title}</span>
                  <span className="sm:hidden">{s.id}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`h-px flex-1 ${done ? "bg-green-300" : "bg-[var(--color-pale-mint)]"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto px-5 py-6 min-h-0">
        {errors.length > 0 && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs space-y-1">
            {errors.map((e) => (
              <p key={e}>• {e}</p>
            ))}
          </div>
        )}

        {hasActiveRedFlags(form) && step >= 2 && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-amber-800 text-xs">
              You reported symptoms that may need urgent medical review. The AI will advise accordingly — if symptoms are severe, seek emergency care.
            </p>
          </div>
        )}

        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-4 max-w-lg">
            <p className="text-sm text-[var(--color-shadow-navy)]/70 mb-2">
              Tell us a bit about yourself so we can tailor your exercise plan.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Age *</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={form.age}
                  onChange={(e) => update("age", e.target.value)}
                  placeholder="e.g. 35"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => update("gender", e.target.value as PatientPerforma["gender"])}
                  className={inputClass}
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_say">Prefer not to say</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>Usual activity level *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { value: "sedentary", label: "Mostly sedentary" },
                  { value: "light", label: "Light activity" },
                  { value: "moderate", label: "Moderate activity" },
                  { value: "active", label: "Very active" },
                  { value: "athlete", label: "Competitive athlete" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => update("activityLevel", opt.value as PatientPerforma["activityLevel"])}
                    className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                      form.activityLevel === opt.value
                        ? "border-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/60 text-[var(--color-deep-teal)] font-semibold"
                        : "border-[var(--color-pale-mint)] hover:bg-[var(--color-pale-mint)]/30"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-4 max-w-lg">
            <p className="text-sm text-[var(--color-shadow-navy)]/70 mb-2">
              Describe your current problem in detail.
            </p>
            <div>
              <label className={labelClass}>Main complaint *</label>
              <textarea
                rows={2}
                value={form.mainComplaint}
                onChange={(e) => update("mainComplaint", e.target.value)}
                placeholder="What is bothering you most?"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Affected area *</label>
                <input
                  value={form.affectedArea}
                  onChange={(e) => update("affectedArea", e.target.value)}
                  placeholder="e.g. Lower back, right knee"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Duration *</label>
                <input
                  value={form.duration}
                  onChange={(e) => update("duration", e.target.value)}
                  placeholder="e.g. 2 weeks, 3 months"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>
                Pain level: <span className="text-[var(--color-deep-teal)] font-bold">{form.painLevel}/10</span>
              </label>
              <input
                type="range"
                min={0}
                max={10}
                value={form.painLevel}
                onChange={(e) => update("painLevel", Number(e.target.value))}
                className="w-full accent-[var(--color-deep-teal)]"
              />
              <div className="flex justify-between text-[10px] text-[var(--color-shadow-navy)]/40 mt-1">
                <span>No pain</span>
                <span>Worst imaginable</span>
              </div>
            </div>
            <div>
              <label className={labelClass}>Pain type (select all that apply)</label>
              <div className="flex flex-wrap gap-2">
                {PAIN_TYPES.map((pt) => (
                  <button
                    key={pt.value}
                    type="button"
                    onClick={() => togglePainType(pt.value)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                      form.painType.includes(pt.value)
                        ? "border-[var(--color-deep-teal)] bg-[var(--color-deep-teal)] text-white"
                        : "border-[var(--color-pale-mint)] hover:bg-[var(--color-pale-mint)]/40"
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>How did it start?</label>
              <div className="flex gap-2">
                {(["sudden", "gradual"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => update("onset", v)}
                    className={`flex-1 px-3 py-2 rounded-lg border text-xs capitalize transition-colors ${
                      form.onset === v
                        ? "border-[var(--color-deep-teal)] bg-[var(--color-pale-mint)]/60 font-semibold"
                        : "border-[var(--color-pale-mint)]"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>What makes it worse?</label>
                <textarea
                  rows={2}
                  value={form.aggravatingFactors}
                  onChange={(e) => update("aggravatingFactors", e.target.value)}
                  placeholder="Sitting, stairs, lifting..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>What makes it better?</label>
                <textarea
                  rows={2}
                  value={form.relievingFactors}
                  onChange={(e) => update("relievingFactors", e.target.value)}
                  placeholder="Rest, heat, stretching..."
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>How does this affect daily life?</label>
              <textarea
                rows={2}
                value={form.dailyImpact}
                onChange={(e) => update("dailyImpact", e.target.value)}
                placeholder="Work, sleep, walking, sports..."
                className={inputClass}
              />
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-4 max-w-lg">
            <p className="text-sm text-[var(--color-shadow-navy)]/70 mb-2">
              Medical background, goals, and a quick safety check.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Previous injuries</label>
                <textarea
                  rows={2}
                  value={form.previousInjuries}
                  onChange={(e) => update("previousInjuries", e.target.value)}
                  placeholder="Past sprains, fractures..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Previous surgeries</label>
                <textarea
                  rows={2}
                  value={form.surgeries}
                  onChange={(e) => update("surgeries", e.target.value)}
                  placeholder="Operations, dates if known"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Medical conditions</label>
                <input
                  value={form.medicalConditions}
                  onChange={(e) => update("medicalConditions", e.target.value)}
                  placeholder="Diabetes, arthritis, etc."
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Current treatment</label>
                <input
                  value={form.currentTreatment}
                  onChange={(e) => update("currentTreatment", e.target.value)}
                  placeholder="Physio, brace, rest..."
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Your goals *</label>
              <textarea
                rows={2}
                value={form.goals}
                onChange={(e) => update("goals", e.target.value)}
                placeholder="Return to sport, reduce pain, walk without limping..."
                className={inputClass}
              />
            </div>

            {/* Specialty fields */}
            {specialtyFields.length > 0 && (
              <div className="pt-2 border-t border-[var(--color-pale-mint)]">
                <p className={`text-xs font-bold ${config.textColor} mb-3 uppercase tracking-wide`}>
                  {config.label} — specific questions
                </p>
                <div className="space-y-3">
                  {specialtyFields.map((field) => (
                    <div key={field.key}>
                      <label className={labelClass}>
                        {field.label}
                        {field.required && " *"}
                      </label>
                      {field.type === "select" && field.options ? (
                        <select
                          value={form.specialtyFields[field.key] ?? ""}
                          onChange={(e) => updateSpecialty(field.key, e.target.value)}
                          className={inputClass}
                        >
                          <option value="">Select</option>
                          {field.options.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      ) : field.type === "textarea" ? (
                        <textarea
                          rows={2}
                          value={form.specialtyFields[field.key] ?? ""}
                          onChange={(e) => updateSpecialty(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className={inputClass}
                        />
                      ) : (
                        <input
                          value={form.specialtyFields[field.key] ?? ""}
                          onChange={(e) => updateSpecialty(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className={inputClass}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Red flags */}
            <div className="pt-2 border-t border-[var(--color-pale-mint)]">
              <p className="text-xs font-bold text-[var(--color-shadow-navy)]/80 mb-2">
                Safety screening — check any that apply
              </p>
              <div className="space-y-2">
                {RED_FLAG_ITEMS.map((item) => (
                  <label
                    key={item.key}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      form.redFlags[item.key]
                        ? "border-amber-400 bg-amber-50"
                        : "border-[var(--color-pale-mint)] hover:bg-[var(--color-pale-mint)]/20"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.redFlags[item.key]}
                      onChange={() => toggleRedFlag(item.key)}
                      className="mt-0.5 accent-[var(--color-deep-teal)]"
                    />
                    <span className="text-xs text-[var(--color-shadow-navy)]/80">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer nav */}
      <div className="px-5 py-4 border-t border-[var(--color-pale-mint)] bg-[var(--color-cream)]/30 flex items-center justify-between gap-3">
        <div>
          {onCancel && step === 1 && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-[var(--color-shadow-navy)]/50 hover:text-[var(--color-deep-teal)]"
            >
              Cancel
            </button>
          )}
          {step > 1 && (
            <button
              type="button"
              onClick={back}
              className="inline-flex items-center gap-1 text-sm text-[var(--color-shadow-navy)]/70 hover:text-[var(--color-deep-teal)]"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}
        </div>
        {step < 3 ? (
          <button
            type="button"
            onClick={next}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
          >
            Continue <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--color-deep-teal)] text-white text-sm font-semibold hover:bg-[var(--color-soft-teal)] transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            Start AI Consultation
          </button>
        )}
      </div>
    </div>
  );
}

import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowRight, AlertCircle, CheckCircle, Info } from "lucide-react";

// Sample protocol content for demo
const sampleContent = {
  causes: [
    "Prolonged sitting or poor posture",
    "Muscle weakness or imbalance",
    "Overuse or repetitive strain",
    "Previous injury or trauma",
    "Age-related degeneration",
  ],
  symptoms: [
    "Localised pain or aching",
    "Reduced range of movement",
    "Stiffness, especially in the morning",
    "Muscle tightness or spasm",
    "Referred pain or tingling",
  ],
  exercises: [
    {
      step: 1,
      title: "Gentle Mobilisation",
      duration: "2–3 minutes",
      reps: "10 repetitions",
      description:
        "Begin with slow, controlled movements through your comfortable range of motion. This warms up the area and begins the healing process.",
    },
    {
      step: 2,
      title: "Strengthening Foundation",
      duration: "5–10 minutes",
      reps: "3 sets of 10",
      description:
        "Isometric holds and gentle strengthening to build the muscle support around the affected area without loading the joint excessively.",
    },
    {
      step: 3,
      title: "Stretching Protocol",
      duration: "5 minutes",
      reps: "Hold 30 seconds × 3",
      description:
        "Targeted stretches to improve flexibility and reduce muscular tension. Breathe steadily throughout and never stretch into sharp pain.",
    },
    {
      step: 4,
      title: "Functional Movement",
      duration: "5–8 minutes",
      reps: "As tolerated",
      description:
        "Progress to more functional exercises that mimic daily activities, building confidence and practical strength.",
    },
    {
      step: 5,
      title: "Cool Down & Rest",
      duration: "5 minutes",
      reps: "Once",
      description:
        "Gentle movement to reduce heart rate and muscle tension. Apply ice for 15 minutes if there is any swelling or heat.",
    },
  ],
  whenToSeeSpecialist: [
    "Pain is severe, worsening, or not improving after 4–6 weeks",
    "You experience numbness, tingling, or weakness in the limbs",
    "Pain follows an accident, fall, or direct trauma",
    "Pain is accompanied by unexplained weight loss or fever",
    "You are unable to perform basic daily activities",
  ],
};

export default async function ProtocolDetailPage({
  params,
}: {
  params: { specialty: string; condition: string };
}) {
  // Try to find in DB first
  let protocol = null;
  try {
    protocol = await db.protocol.findFirst({
      where: { slug: params.condition, isPublished: true },
    });
  } catch {
    // DB not migrated yet — use sample content below
  }

  // Build display data
  const title = protocol?.title ?? params.condition.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const overview = protocol?.overview ?? "This protocol provides evidence-based guidance for managing this condition through physiotherapy. The following exercises and recommendations have been compiled by clinical experts to support your recovery journey.";
  const content = (protocol?.content as typeof sampleContent) ?? sampleContent;

  const specialtyLabels: Record<string, string> = {
    neuro: "Neurology",
    msk: "Musculoskeletal",
    gynaec: "Gynaecological",
    paeds: "Paediatric",
  };

  return (
    <>
      <Header />
      <main>
        {/* Breadcrumb + Hero */}
        <section className="bg-[var(--color-pale-mint)]/30 py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-sm text-[var(--color-shadow-navy)]/50 mb-6">
              <Link href="/patient/browse" className="hover:text-[var(--color-soft-teal)]">Library</Link>
              <span>/</span>
              <Link href={`/patient/browse/${params.specialty}`} className="hover:text-[var(--color-soft-teal)]">
                {specialtyLabels[params.specialty] ?? params.specialty}
              </Link>
              <span>/</span>
              <span className="text-[var(--color-deep-teal)] font-medium">{title}</span>
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)] text-xs font-semibold mb-4">
              {specialtyLabels[params.specialty]} Protocol
            </span>
            <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-4xl sm:text-5xl mb-4">
              {title}
            </h1>
          </div>
        </section>

        {/* Disclaimer */}
        <div className="bg-[var(--color-soft-teal)]/10 border-b border-[var(--color-soft-teal)]/20 py-3">
          <p className="max-w-4xl mx-auto px-4 text-center text-xs text-[var(--color-deep-teal)]">
            ⚠️ This content is for educational purposes only and does not constitute medical advice.
            Always consult a qualified physiotherapist before beginning any treatment.
          </p>
        </div>

        <article className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Overview */}
            <section className="mb-10">
              <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-2xl mb-4">
                Condition Overview
              </h2>
              <p className="text-[var(--color-shadow-navy)]/80 leading-relaxed text-base">{overview}</p>
              <p className="text-[var(--color-shadow-navy)]/70 leading-relaxed mt-4">
                Physiotherapy plays a crucial role in managing this condition. A structured exercise
                program, combined with education and lifestyle modifications, can significantly reduce
                symptoms and improve quality of life.
              </p>
            </section>

            {/* Causes & Symptoms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              <div className="rounded-xl bg-[var(--color-cream)] border border-[var(--color-pale-mint)] p-6">
                <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-4">
                  Common Causes
                </h3>
                <ul className="space-y-2.5">
                  {(content.causes ?? sampleContent.causes).map((cause: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--color-shadow-navy)]/80">
                      <Info className="w-4 h-4 text-[var(--color-soft-teal)] shrink-0 mt-0.5" />
                      {cause}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[var(--color-cream)] border border-[var(--color-pale-mint)] p-6">
                <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-4">
                  Signs & Symptoms
                </h3>
                <ul className="space-y-2.5">
                  {(content.symptoms ?? sampleContent.symptoms).map((symptom: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--color-shadow-navy)]/80">
                      <CheckCircle className="w-4 h-4 text-[var(--color-soft-teal)] shrink-0 mt-0.5" />
                      {symptom}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Exercise protocol */}
            <section className="mb-10">
              <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-2xl mb-6">
                Basic Treatment Protocol
              </h2>
              <div className="space-y-4">
                {(content.exercises ?? sampleContent.exercises).map((exercise: typeof sampleContent.exercises[0], i: number) => (
                  <div
                    key={i}
                    className="flex gap-4 p-5 rounded-xl bg-white border border-[var(--color-pale-mint)] hover:shadow-[0_2px_12px_rgba(15,44,43,0.06)] transition-shadow"
                  >
                    <div className="w-10 h-10 rounded-full bg-[var(--color-deep-teal)] text-white font-heading font-bold text-sm flex items-center justify-center shrink-0">
                      {exercise.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <h4 className="font-heading font-bold text-[var(--color-deep-teal)]">
                          {exercise.title}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-[var(--color-pale-mint)] text-xs text-[var(--color-deep-teal)] font-semibold">
                          {exercise.duration}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[var(--color-cream)] border border-[var(--color-pale-mint)] text-xs text-[var(--color-shadow-navy)]/70">
                          {exercise.reps}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--color-shadow-navy)]/70 leading-relaxed">
                        {exercise.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* When to see a specialist */}
            <section className="mb-10">
              <div className="rounded-xl bg-[var(--color-soft-teal)]/10 border border-[var(--color-soft-teal)]/30 p-6">
                <div className="flex items-start gap-3 mb-4">
                  <AlertCircle className="w-5 h-5 text-[var(--color-soft-teal)] shrink-0" />
                  <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg">
                    When to See a Specialist
                  </h3>
                </div>
                <p className="text-sm text-[var(--color-shadow-navy)]/70 mb-4">
                  While self-management is effective for many people, please seek professional help if:
                </p>
                <ul className="space-y-2">
                  {(content.whenToSeeSpecialist ?? sampleContent.whenToSeeSpecialist).map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[var(--color-shadow-navy)]/80">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-soft-teal)] shrink-0 mt-1.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* CTA */}
            <section className="rounded-2xl bg-[var(--color-deep-teal)] p-8 text-center">
              <h3 className="font-heading font-bold text-white text-2xl mb-3">
                Get Personalised Treatment
              </h3>
              <p className="text-on-dark-muted mb-6 max-w-md mx-auto leading-relaxed">
                Connect with a verified {specialtyLabels[params.specialty]} specialist for a tailored
                treatment plan designed specifically for your needs.
              </p>
              <Link
                href="/patient/consult"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[var(--color-cream)] text-[var(--color-deep-teal)] font-bold hover:bg-white transition-colors"
              >
                Book a Consultation
                <ArrowRight className="w-4 h-4" />
              </Link>
            </section>

            {/* Disclaimer footer */}
            <div className="mt-10 p-4 rounded-lg bg-[var(--color-cream)] border border-[var(--color-pale-mint)] text-center">
              <p className="text-xs text-[var(--color-shadow-navy)]/50 leading-relaxed">
                ⚠️ <strong>Medical Disclaimer:</strong> This content is for educational purposes only
                and does not constitute medical advice. Always consult a qualified physiotherapist
                before beginning any treatment. Individual results may vary.
              </p>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

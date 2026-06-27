import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { notFound } from "next/navigation";

const specialtyMeta: Record<string, {
  title: string;
  description: string;
  color: string;
  gradient: string;
}> = {
  neuro: {
    title: "Neurology",
    description: "Stroke rehabilitation, nerve pain management, balance and coordination disorders.",
    color: "bg-purple-100 text-purple-700",
    gradient: "from-purple-50 to-[var(--color-pale-mint)]",
  },
  msk: {
    title: "Musculoskeletal",
    description: "Back pain, joint problems, sports injuries, and post-surgical rehabilitation.",
    color: "bg-blue-100 text-blue-700",
    gradient: "from-blue-50 to-[var(--color-pale-mint)]",
  },
  gynaec: {
    title: "Gynaecological",
    description: "Pelvic floor therapy, prenatal and postnatal care, women's health.",
    color: "bg-pink-100 text-pink-700",
    gradient: "from-pink-50 to-[var(--color-pale-mint)]",
  },
  paeds: {
    title: "Paediatric",
    description: "Developmental physiotherapy, childhood injury recovery, movement disorders.",
    color: "bg-yellow-100 text-yellow-700",
    gradient: "from-yellow-50 to-[var(--color-pale-mint)]",
  },
};

const specialtyEnum: Record<string, string> = {
  neuro: "NEURO",
  msk: "MSK",
  gynaec: "GYNAECOLOGICAL",
  paeds: "PAEDIATRIC",
};

// Static sample protocols for display when DB is empty
const sampleProtocols: Record<string, Array<{ title: string; slug: string; overview: string }>> = {
  neuro: [
    { title: "Stroke Rehabilitation", slug: "stroke-rehab", overview: "Comprehensive rehabilitation protocol for post-stroke recovery focusing on motor function, balance, and daily activities." },
    { title: "Sciatica Management", slug: "sciatica", overview: "Evidence-based approach to managing sciatic nerve pain through targeted exercises and lifestyle modifications." },
    { title: "Balance Disorders", slug: "balance-disorders", overview: "Vestibular rehabilitation and balance training for patients with dizziness and stability issues." },
    { title: "Peripheral Neuropathy", slug: "peripheral-neuropathy", overview: "Physiotherapy interventions for managing peripheral nerve damage and associated symptoms." },
  ],
  msk: [
    { title: "Lower Back Pain", slug: "lower-back-pain", overview: "Comprehensive protocol for acute and chronic lower back pain management with graded exercises." },
    { title: "Rotator Cuff Injury", slug: "rotator-cuff", overview: "Progressive rehabilitation program for rotator cuff tears and impingement syndrome." },
    { title: "Knee Osteoarthritis", slug: "knee-osteoarthritis", overview: "Exercise-based management of knee OA to reduce pain and improve function." },
    { title: "Tennis Elbow", slug: "tennis-elbow", overview: "Eccentric loading and physiotherapy for lateral epicondylalgia management." },
    { title: "Neck Pain", slug: "neck-pain", overview: "Manual therapy and exercise program for cervical spine pain and dysfunction." },
    { title: "Plantar Fasciitis", slug: "plantar-fasciitis", overview: "Stretching and loading program for heel pain and plantar fascia rehabilitation." },
  ],
  gynaec: [
    { title: "Pelvic Floor Dysfunction", slug: "pelvic-floor", overview: "Targeted exercises and techniques for pelvic floor strengthening and coordination." },
    { title: "Prenatal Physiotherapy", slug: "prenatal", overview: "Safe exercise and pain management strategies throughout pregnancy." },
    { title: "Postnatal Recovery", slug: "postnatal", overview: "Gentle rehabilitation program to restore function and strength after childbirth." },
    { title: "Prolapse Rehabilitation", slug: "prolapse", overview: "Conservative physiotherapy management for pelvic organ prolapse." },
  ],
  paeds: [
    { title: "Developmental Delay", slug: "developmental-delay", overview: "Physiotherapy interventions to support motor development milestones in children." },
    { title: "Cerebral Palsy Management", slug: "cerebral-palsy", overview: "Functional physiotherapy approach for children with cerebral palsy." },
    { title: "Flat Feet (Pes Planus)", slug: "flat-feet", overview: "Assessment and treatment program for paediatric flat foot conditions." },
    { title: "Childhood Scoliosis", slug: "scoliosis", overview: "Schroth method and exercise-based management for spinal curvature in adolescents." },
  ],
};

export default async function SpecialtyPage({ params }: { params: { specialty: string } }) {
  const meta = specialtyMeta[params.specialty];
  if (!meta) notFound();

  const enumVal = specialtyEnum[params.specialty];

  type SpecialtyEnum = "NEURO" | "MSK" | "GYNAECOLOGICAL" | "PAEDIATRIC";
  let protocols: Awaited<ReturnType<typeof db.protocol.findMany>> = [];
  try {
    protocols = await db.protocol.findMany({
      where: { specialty: enumVal as SpecialtyEnum, isPublished: true },
      orderBy: { createdAt: "asc" },
    });
  } catch {
    // DB not migrated yet — uses sample data fallback below
  }

  // Fall back to sample data if DB is empty
  const displayProtocols = protocols.length > 0
    ? protocols.map((p: typeof protocols[0]) => ({ title: p.title, slug: p.slug, overview: p.overview }))
    : sampleProtocols[params.specialty] || [];

  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className={`bg-gradient-to-br ${meta.gradient} py-16 relative overflow-hidden`}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href="/patient/browse"
              className="inline-flex items-center gap-2 text-sm text-[var(--color-soft-teal)] hover:underline mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Library
            </Link>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${meta.color} mb-4`}>
              {meta.title}
            </span>
            <h1 className="font-heading font-bold text-[var(--color-deep-teal)] text-5xl mb-4">
              {meta.title} Physiotherapy
            </h1>
            <p className="text-[var(--color-shadow-navy)]/70 text-lg max-w-xl">{meta.description}</p>
          </div>
        </section>

        {/* Disclaimer */}
        <div className="bg-[var(--color-soft-teal)]/10 border-b border-[var(--color-soft-teal)]/20 py-3">
          <p className="max-w-5xl mx-auto px-4 text-center text-xs text-[var(--color-deep-teal)]">
            ⚠️ This content is for educational purposes only. Always consult a qualified physiotherapist before beginning any treatment.
          </p>
        </div>

        {/* Protocols grid */}
        <section className="py-14 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-2xl mb-8">
              {displayProtocols.length} Protocols Available
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayProtocols.map((protocol) => (
                <Link
                  key={protocol.slug}
                  href={`/patient/browse/${params.specialty}/${protocol.slug}`}
                  className="group rounded-xl border border-[var(--color-pale-mint)] bg-[var(--color-cream)] p-5 hover:bg-white hover:shadow-[0_4px_20px_rgba(15,44,43,0.10)] hover:border-[var(--color-soft-teal)] transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-[var(--color-pale-mint)] flex items-center justify-center mb-3 group-hover:bg-[var(--color-soft-teal)] transition-colors">
                    <BookOpen className="w-5 h-5 text-[var(--color-deep-teal)] group-hover:text-white" />
                  </div>
                  <h3 className="font-heading font-bold text-[var(--color-deep-teal)] mb-2 group-hover:text-[var(--color-soft-teal)] transition-colors">
                    {protocol.title}
                  </h3>
                  <p className="text-sm text-[var(--color-shadow-navy)]/60 leading-relaxed line-clamp-2">
                    {protocol.overview}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-[var(--color-soft-teal)] text-xs font-semibold">
                    Read protocol <ArrowRight className="w-3 h-3" />
                  </div>
                </Link>
              ))}
            </div>

            {/* CTA */}
            <div className="mt-12 p-6 rounded-2xl bg-[var(--color-pale-mint)]/40 border border-[var(--color-pale-mint)] text-center">
              <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-xl mb-2">
                Need personalised guidance?
              </h3>
              <p className="text-[var(--color-shadow-navy)]/70 text-sm mb-4">
                Our verified {meta.title} specialists can create a tailored treatment plan for you.
              </p>
              <Link
                href="/patient/consult"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--color-deep-teal)] text-white font-semibold text-sm hover:bg-[var(--color-soft-teal)] transition-colors"
              >
                Book a consultation
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

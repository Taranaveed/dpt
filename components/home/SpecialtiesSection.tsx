import Link from "next/link";
import { Brain, Bone, Baby, Heart } from "lucide-react";

const specialties = [
  {
    icon: Brain,
    title: "Neurology",
    slug: "neuro",
    description: "Stroke rehabilitation, nerve pain management, balance and coordination disorders.",
    color: "from-purple-50 to-[var(--color-pale-mint)]",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
  },
  {
    icon: Bone,
    title: "Musculoskeletal",
    slug: "msk",
    description: "Back pain, joint problems, sports injuries, and post-surgical rehabilitation.",
    color: "from-blue-50 to-[var(--color-pale-mint)]",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
  {
    icon: Heart,
    title: "Gynaecological",
    slug: "gynaec",
    description: "Pelvic floor therapy, prenatal and postnatal care, women's health physiotherapy.",
    color: "from-pink-50 to-[var(--color-pale-mint)]",
    iconBg: "bg-pink-100",
    iconColor: "text-pink-600",
  },
  {
    icon: Baby,
    title: "Paediatric",
    slug: "paeds",
    description: "Developmental physiotherapy, childhood injury recovery, movement disorders.",
    color: "from-yellow-50 to-[var(--color-pale-mint)]",
    iconBg: "bg-yellow-100",
    iconColor: "text-yellow-600",
  },
];

export default function SpecialtiesSection() {
  return (
    <section className="py-20 bg-[var(--color-cream)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-soft-teal)] mb-3">
            Areas of Expertise
          </p>
          <h2 className="font-heading font-bold text-[var(--color-deep-teal)] text-4xl sm:text-5xl mb-4">
            Our Specialties
          </h2>
          <p className="text-[var(--color-shadow-navy)] max-w-xl mx-auto text-base leading-relaxed">
            Evidence-based protocols and specialist care across four key physiotherapy domains.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {specialties.map((spec) => {
            const Icon = spec.icon;
            return (
              <Link
                key={spec.slug}
                href={`/patient/browse/${spec.slug}`}
                className={`group relative rounded-xl p-6 bg-gradient-to-br ${spec.color} border border-[var(--color-pale-mint)] hover:bg-white hover:shadow-[0_8px_32px_rgba(15,44,43,0.12)] transition-all duration-200 hover:-translate-y-1`}
              >
                <div className={`w-14 h-14 rounded-xl ${spec.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <Icon className={`w-7 h-7 ${spec.iconColor}`} />
                </div>
                <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-lg mb-2">
                  {spec.title}
                </h3>
                <p className="text-sm text-[var(--color-shadow-navy)] leading-relaxed">
                  {spec.description}
                </p>
                <div className="mt-4 text-[var(--color-soft-teal)] text-sm font-semibold group-hover:text-[var(--color-deep-teal)] transition-colors">
                  Explore protocols →
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

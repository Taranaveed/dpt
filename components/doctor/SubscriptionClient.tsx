"use client";

import { useState } from "react";
import { CheckCircle, Zap, Building2, ArrowRight, CreditCard } from "lucide-react";

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "Rs 2,999",
    period: "/month",
    description: "Perfect for independent practitioners just getting started",
    features: [
      "Up to 10 patients/month",
      "Online consultation listings",
      "Basic profile page",
      "Email support",
    ],
    cta: "Get Starter",
    icon: Zap,
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: "Rs 7,999",
    period: "/month",
    description: "For established practitioners wanting unlimited growth",
    features: [
      "Unlimited patients",
      "Priority search listing",
      "Home visit listings",
      "Advanced analytics",
      "Priority support",
      "Custom availability",
    ],
    cta: "Go Pro",
    icon: CheckCircle,
    popular: true,
  },
  {
    id: "clinic",
    name: "Clinic",
    price: "Rs 19,999",
    period: "/month",
    description: "Multi-practitioner clinics with central management",
    features: [
      "Up to 10 practitioners",
      "Clinic branding",
      "Centralised scheduling",
      "Dedicated account manager",
      "All Pro features",
    ],
    cta: "Contact Sales",
    icon: Building2,
    popular: false,
  },
];

export default function SubscriptionClient({
  currentPlan,
  subscriptionStatus,
  subscriptionEnds,
}: {
  currentPlan: string | null;
  subscriptionStatus: string | null;
  subscriptionEnds: string | null;
}) {
  const [loading, setLoading] = useState<string | null>(null);

  async function handleSubscribe(planId: string) {
    if (planId === "clinic") {
      window.open("mailto:hello@yrpphysio.com?subject=Clinic Plan Enquiry", "_blank");
      return;
    }

    setLoading(planId);
    try {
      const res = await fetch("/api/stripe/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div>
      {/* Current plan banner */}
      {currentPlan && (
        <div className="mb-8 flex items-start gap-3 p-5 rounded-xl bg-[var(--color-pale-mint)]/50 border border-[var(--color-pale-mint)]">
          <CreditCard className="w-5 h-5 text-[var(--color-deep-teal)] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-[var(--color-deep-teal)]">
              Current Plan: <span className="capitalize">{currentPlan}</span>
            </p>
            <p className="text-sm text-[var(--color-shadow-navy)]/70 mt-0.5">
              Status:{" "}
              <span className={subscriptionStatus === "active" ? "text-[var(--color-success)] font-semibold" : "text-[var(--color-error)]"}>
                {subscriptionStatus === "active" ? "Active" : subscriptionStatus ?? "—"}
              </span>
              {subscriptionEnds && (
                <span className="ml-2 text-[var(--color-shadow-navy)]/50">
                  · Renews {new Date(subscriptionEnds).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" })}
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isCurrent = currentPlan === plan.id;

          return (
            <div
              key={plan.id}
              className={`relative rounded-2xl border-2 p-6 flex flex-col ${
                plan.popular
                  ? "border-[var(--color-deep-teal)] shadow-[0_8px_32px_rgba(23,78,79,0.15)]"
                  : "border-[var(--color-pale-mint)]"
              } ${isCurrent ? "bg-[var(--color-pale-mint)]/30" : "bg-white"}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[var(--color-deep-teal)] text-white text-xs font-bold">
                  Most Popular
                </div>
              )}

              <div className={`w-12 h-12 rounded-xl mb-4 flex items-center justify-center ${plan.popular ? "bg-[var(--color-deep-teal)] text-white" : "bg-[var(--color-pale-mint)] text-[var(--color-deep-teal)]"}`}>
                <Icon className="w-6 h-6" />
              </div>

              <h3 className="font-heading font-bold text-[var(--color-deep-teal)] text-xl mb-1">
                {plan.name}
              </h3>
              <p className="text-sm text-[var(--color-shadow-navy)]/60 mb-4">{plan.description}</p>

              <div className="mb-6">
                <span className="font-heading font-bold text-4xl text-[var(--color-deep-teal)]">
                  {plan.price}
                </span>
                <span className="text-[var(--color-shadow-navy)]/50 text-sm">{plan.period}</span>
              </div>

              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-[var(--color-shadow-navy)]/80">
                    <CheckCircle className="w-4 h-4 text-[var(--color-success)] shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan.id)}
                disabled={loading === plan.id || isCurrent}
                className={`w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${
                  plan.popular || isCurrent
                    ? "bg-[var(--color-deep-teal)] text-white hover:bg-[var(--color-soft-teal)]"
                    : "border-2 border-[var(--color-deep-teal)] text-[var(--color-deep-teal)] hover:bg-[var(--color-pale-mint)]"
                }`}
              >
                {isCurrent ? "Current Plan" : loading === plan.id ? "Redirecting…" : plan.cta}
                {!isCurrent && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

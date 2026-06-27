import Stripe from "stripe";

let stripeClient: Stripe | null = null;

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.startsWith("sk_"));
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key?.startsWith("sk_")) {
    throw new Error("Stripe is not configured");
  }

  if (!stripeClient) {
    stripeClient = new Stripe(key, {
      apiVersion: "2026-06-24.dahlia",
      typescript: true,
    });
  }

  return stripeClient;
}

export const PLANS = {
  starter: {
    name: "Starter",
    description: "Up to 10 patients/month",
    price: "Rs 2,999/month",
    priceId: process.env.STRIPE_DOCTOR_STARTER_PRICE_ID!,
    features: ["Up to 10 patients/month", "Online consultations", "Profile listing", "Email support"],
  },
  pro: {
    name: "Pro",
    description: "Unlimited patients",
    price: "Rs 7,999/month",
    priceId: process.env.STRIPE_DOCTOR_PRO_PRICE_ID!,
    features: [
      "Unlimited patients",
      "Priority listing",
      "Advanced analytics",
      "Home visit listings",
      "Priority support",
    ],
  },
} as const;

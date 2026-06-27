import { NextResponse } from "next/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { db } from "@/lib/db";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  if (!isStripeConfigured() || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe webhook not configured" }, { status: 503 });
  }

  let event: Stripe.Event;

  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook signature error:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const { userId, planId, appointmentId, type } = session.metadata ?? {};

        if (appointmentId && type === "consultation") {
          await db.appointment.update({
            where: { id: appointmentId },
            data: {
              status: "CONFIRMED",
              stripePaymentId: session.payment_intent as string,
            },
          });
        } else if (userId && planId) {
          await db.doctorProfile.update({
            where: { userId },
            data: {
              subscriptionId: session.subscription as string,
              subscriptionPlan: planId,
              subscriptionStatus: "active",
              subscriptionEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            },
          });
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const periodEnd = (sub as Stripe.Subscription & { current_period_end?: number }).current_period_end;
        await db.doctorProfile.updateMany({
          where: { subscriptionId: sub.id },
          data: {
            subscriptionStatus: sub.status,
            subscriptionEnds: periodEnd ? new Date(periodEnd * 1000) : undefined,
          },
        });
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await db.doctorProfile.updateMany({
          where: { subscriptionId: sub.id },
          data: {
            subscriptionStatus: "cancelled",
            subscriptionPlan: null,
          },
        });
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice & { subscription?: string | null };
        const subId = typeof invoice.subscription === "string" ? invoice.subscription : null;

        if (subId) {
          const profile = await db.doctorProfile.findFirst({
            where: { subscriptionId: subId },
          });

          if (profile) {
            await db.notification.create({
              data: {
                userId: profile.userId,
                type: "SUBSCRIPTION_RENEWAL",
                title: "Payment Failed",
                message: "Your subscription payment has failed. Please update your payment method to maintain access.",
                link: "/doctor/subscription",
              },
            });
          }
        }
        break;
      }
    }
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

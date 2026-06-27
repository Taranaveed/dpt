import { getStripe, isStripeConfigured } from "@/lib/stripe";

type CheckoutParams = {
  appointmentId: string;
  doctorName: string;
  fee: number;
  currency: string;
  patientEmail?: string;
};

export async function createAppointmentCheckout({
  appointmentId,
  doctorName,
  fee,
  currency,
  patientEmail,
}: CheckoutParams): Promise<string | null> {
  if (!isStripeConfigured()) return null;

  try {
    const stripe = getStripe();
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
              name: `Consultation with ${doctorName}`,
              description: "Your Relief Physio — physiotherapy consultation",
            },
            unit_amount: Math.round(fee * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/patient/appointments?booked=true&paid=true`,
      cancel_url: `${process.env.NEXTAUTH_URL}/patient/consult?cancelled=true`,
      metadata: { appointmentId, type: "consultation" },
      customer_email: patientEmail,
    });

    if (checkoutSession.url) {
      await stripe.checkout.sessions.update(checkoutSession.id, {
        metadata: { appointmentId, type: "consultation" },
      });
    }

    return checkoutSession.url;
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return null;
  }
}

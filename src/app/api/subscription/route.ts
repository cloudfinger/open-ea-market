import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAppUrl, getDefaultSiteName } from "@/lib/env";
import {
  formatAmountForStripe,
  getStripe,
  getStripeCurrency,
  getStripePaymentMethodOptions,
  getStripePaymentMethodTypes,
} from "@/lib/stripe";
import { getVipPlanPrice, isVipPlan } from "@/lib/vip-membership";

export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const plan = formData.get("plan");

    if (!isVipPlan(plan)) {
      return NextResponse.json(
        { error: "Invalid plan" },
        { status: 400 }
      );
    }

    // Check if already VIP
    const user = await db.user.findUnique({
      where: { id: session.user.id },
    });

    if (user?.role === "VIP" && user.vipExpiresAt && user.vipExpiresAt > new Date()) {
      return NextResponse.json(
        { error: "Already VIP" },
        { status: 400 }
      );
    }

    // Get or create Stripe customer
    let customerId = user?.stripeCustomerId;

    if (!customerId) {
      const stripe = getStripe();
      const customer = await stripe.customers.create({
        email: session.user.email!,
        name: session.user.name || undefined,
        metadata: {
          userId: session.user.id,
        },
      });
      customerId = customer.id;

      // Update user with Stripe customer ID
      await db.user.update({
        where: { id: session.user.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const amount = getVipPlanPrice(plan);
    const planName = plan === "MONTHLY" ? "Monthly" : "Yearly";
    const appUrl = getAppUrl();
    const siteName = getDefaultSiteName();
    const stripe = getStripe();
    const stripeCurrency = getStripeCurrency();

    const paymentMethodTypes = getStripePaymentMethodTypes();

    // Stripe only collects this payment. The app manages VIP validity locally.
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: paymentMethodTypes,
      payment_method_options: getStripePaymentMethodOptions(paymentMethodTypes),
      line_items: [
        {
          price_data: {
            currency: stripeCurrency,
            product_data: {
              name: `${siteName} VIP ${planName}`,
              description: `${siteName} VIP ${planName} access`,
            },
            unit_amount: formatAmountForStripe(amount),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/cancel`,
      metadata: {
        checkoutType: "VIP",
        userId: session.user.id,
        plan,
        amount: String(amount),
      },
    });

    // Use 303 after POST so the browser opens Stripe Checkout with GET.
    return NextResponse.redirect(checkoutSession.url!, 303);
  } catch (error) {
    console.error("Subscription error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { sendEmail, generatePurchaseSuccessEmail } from "@/lib/email";
import { getAppUrl, requireEnv } from "@/lib/env";
import {
  calculateVipPeriod,
  isVipPlan,
} from "@/lib/vip-membership";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "No signature" },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      const stripe = getStripe();
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        requireEnv("STRIPE_WEBHOOK_SECRET")
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown signature error";
      console.error("Webhook signature verification failed:", message);
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  if (session.metadata?.checkoutType === "VIP") {
    await handleVipCheckoutCompleted(session);
    return;
  }

  const { orderId, userId, productId } = session.metadata || {};

  if (!orderId || !userId || !productId) {
    console.error("Missing metadata in checkout session");
    return;
  }

  // Update order status
  await db.order.update({
    where: { id: orderId },
    data: {
      status: "COMPLETED",
      stripePaymentIntentId: getPaymentIntentId(session),
    },
  });

  // Get product info for email
  const product = await db.product.findUnique({
    where: { id: productId },
  });

  const user = await db.user.findUnique({
    where: { id: userId },
  });

  if (product && user) {
    // Send purchase success email
    const downloadLink = `${getAppUrl()}/dashboard/downloads`;
    const { subject, html } = generatePurchaseSuccessEmail(product.name, downloadLink);

    try {
      await sendEmail({ to: user.email, subject, html });
    } catch (emailError) {
      console.error("Failed to send purchase email:", emailError);
    }
  }
}

async function handleVipCheckoutCompleted(session: Stripe.Checkout.Session) {
  const { userId, plan } = session.metadata || {};

  if (!userId || !isVipPlan(plan)) {
    console.error("Missing VIP metadata in checkout session");
    return;
  }

  const user = await db.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    console.error("VIP checkout user not found");
    return;
  }

  const paidAt = new Date();
  const { currentPeriodStart, currentPeriodEnd } = calculateVipPeriod(
    plan,
    paidAt,
    user.vipExpiresAt
  );

  await db.subscription.upsert({
    where: { stripeSubscriptionId: session.id },
    update: {
      status: "ACTIVE",
      currentPeriodStart,
      currentPeriodEnd,
    },
    create: {
      userId,
      // Legacy column name: for manual-renewal VIP payments we store the Checkout Session ID.
      stripeSubscriptionId: session.id,
      plan,
      status: "ACTIVE",
      currentPeriodStart,
      currentPeriodEnd,
    },
  });

  await db.user.update({
    where: { id: userId },
    data: {
      role: "VIP",
      vipExpiresAt: currentPeriodEnd,
    },
  });
}

function getPaymentIntentId(session: Stripe.Checkout.Session) {
  if (typeof session.payment_intent === "string") {
    return session.payment_intent;
  }

  return session.payment_intent?.id || null;
}

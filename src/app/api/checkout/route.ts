import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import {
  formatAmountForStripe,
  getStripe,
  getStripeCurrency,
  getStripePaymentMethodOptions,
  getStripePaymentMethodTypes,
} from "@/lib/stripe";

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
    const productId = formData.get("productId") as string;

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Get product
    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.isActive) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Check if already purchased
    const existingOrder = await db.order.findFirst({
      where: {
        userId: session.user.id,
        productId,
        status: "COMPLETED",
      },
    });

    if (existingOrder) {
      return NextResponse.json(
        { error: "Already purchased" },
        { status: 400 }
      );
    }

    // Get user from database
    const user = await db.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Get or create Stripe customer
    let customerId = user.stripeCustomerId;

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

    const stripe = getStripe();
    const stripeCurrency = getStripeCurrency();

    // Create order
    const order = await db.order.create({
      data: {
        userId: session.user.id,
        productId,
        amount: product.price,
        currency: stripeCurrency.toUpperCase(),
        status: "PENDING",
      },
    });

    const paymentMethodTypes = getStripePaymentMethodTypes();

    const appUrl = getAppUrl();

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: paymentMethodTypes,
      payment_method_options: getStripePaymentMethodOptions(paymentMethodTypes),
      line_items: [
        {
          price_data: {
            currency: stripeCurrency,
            product_data: {
              name: product.name,
              description: product.description.substring(0, 200),
              images: product.thumbnailUrl
                ? [`${appUrl}/api/files/${product.thumbnailUrl}`]
                : [],
            },
            unit_amount: formatAmountForStripe(Number(product.price)),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/cancel`,
      metadata: {
        orderId: order.id,
        userId: session.user.id,
        productId,
      },
    });

    // Update order with Stripe payment intent ID
    await db.order.update({
      where: { id: order.id },
      data: { stripePaymentIntentId: checkoutSession.payment_intent as string },
    });

    // Use 303 after POST so the browser opens Stripe Checkout with GET.
    return NextResponse.redirect(checkoutSession.url!, 303);
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

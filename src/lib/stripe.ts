import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not set");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-04-22.dahlia",
  typescript: true,
});

export const STRIPE_CURRENCY = "cny";

type SupportedPaymentMethodType = "card" | "wechat_pay";

export function getStripePaymentMethodTypes(): SupportedPaymentMethodType[] {
  const methods = (process.env.STRIPE_PAYMENT_METHOD_TYPES || "card")
    .split(",")
    .map((method) => method.trim())
    .filter((method): method is SupportedPaymentMethodType =>
      method === "card" || method === "wechat_pay"
    );

  return methods.length > 0 ? methods : ["card"];
}

export function getStripePaymentMethodOptions(methods: SupportedPaymentMethodType[]) {
  if (!methods.includes("wechat_pay")) {
    return undefined;
  }

  return {
    wechat_pay: {
      client: "web" as const,
    },
  };
}

export function formatAmountForStripe(amount: number): number {
  // Stripe expects amount in smallest currency unit (fen for CNY)
  return Math.round(amount * 100);
}

export function formatAmountFromStripe(amount: number): number {
  return amount / 100;
}

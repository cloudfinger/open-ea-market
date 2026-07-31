import Stripe from "stripe";
import { requireEnv } from "./env";

let stripeClient: Stripe | null = null;

export function getStripe() {
  if (!stripeClient) {
    stripeClient = new Stripe(requireEnv("STRIPE_SECRET_KEY"), {
      apiVersion: "2026-04-22.dahlia",
      typescript: true,
    });
  }

  return stripeClient;
}

export function getStripeCurrency() {
  return requireEnv("STRIPE_CURRENCY").toLowerCase();
}

type SupportedPaymentMethodType = "card" | "wechat_pay";

export function getStripePaymentMethodTypes(): SupportedPaymentMethodType[] {
  const methods = requireEnv("STRIPE_PAYMENT_METHOD_TYPES")
    .split(",")
    .map((method) => method.trim())
    .filter((method): method is SupportedPaymentMethodType =>
      method === "card" || method === "wechat_pay"
    );

  if (methods.length === 0) {
    throw new Error("STRIPE_PAYMENT_METHOD_TYPES has no supported payment methods");
  }

  return methods;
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

export type VipPlan = "MONTHLY" | "YEARLY";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const VIP_PLAN_ENV: Record<VipPlan, { price: string; days: string }> = {
  MONTHLY: {
    price: "VIP_MONTHLY_PRICE",
    days: "VIP_MONTHLY_DAYS",
  },
  YEARLY: {
    price: "VIP_YEARLY_PRICE",
    days: "VIP_YEARLY_DAYS",
  },
};

export function isVipPlan(plan: unknown): plan is VipPlan {
  return plan === "MONTHLY" || plan === "YEARLY";
}

export function getVipPlanPrice(plan: VipPlan): number {
  return getNumberEnv(VIP_PLAN_ENV[plan].price);
}

export function getVipPlanDurationDays(plan: VipPlan): number {
  return getNumberEnv(VIP_PLAN_ENV[plan].days);
}

export function calculateVipPeriod(
  plan: VipPlan,
  paidAt: Date,
  existingVipExpiresAt?: Date | null
) {
  const currentPeriodStart =
    existingVipExpiresAt && existingVipExpiresAt > paidAt
      ? new Date(existingVipExpiresAt)
      : new Date(paidAt);

  const currentPeriodEnd = new Date(
    currentPeriodStart.getTime() + getVipPlanDurationDays(plan) * DAY_IN_MS
  );

  return {
    currentPeriodStart,
    currentPeriodEnd,
  };
}

function getNumberEnv(name: string) {
  const value = process.env[name];
  const parsed = Number(value);

  if (!value || !Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive number`);
  }

  return parsed;
}

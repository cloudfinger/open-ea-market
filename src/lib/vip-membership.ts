export type VipPlan = "MONTHLY" | "YEARLY";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const VIP_PLAN_PRICE: Record<VipPlan, number> = {
  MONTHLY: 250,
  YEARLY: 800,
};

const VIP_PLAN_DAYS: Record<VipPlan, number> = {
  MONTHLY: 30,
  YEARLY: 365,
};

export function isVipPlan(plan: unknown): plan is VipPlan {
  return plan === "MONTHLY" || plan === "YEARLY";
}

export function getVipPlanPrice(plan: VipPlan): number {
  return VIP_PLAN_PRICE[plan];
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
    currentPeriodStart.getTime() + VIP_PLAN_DAYS[plan] * DAY_IN_MS
  );

  return {
    currentPeriodStart,
    currentPeriodEnd,
  };
}

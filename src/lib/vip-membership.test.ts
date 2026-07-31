import assert from "node:assert/strict";

import {
  calculateVipPeriod,
  getVipPlanPrice,
  type VipPlan,
} from "./vip-membership";

process.env.VIP_MONTHLY_PRICE = "250";
process.env.VIP_YEARLY_PRICE = "800";
process.env.VIP_MONTHLY_DAYS = "30";
process.env.VIP_YEARLY_DAYS = "365";

const paidAt = new Date("2026-05-30T00:00:00.000Z");

assert.equal(getVipPlanPrice("MONTHLY"), Number(process.env.VIP_MONTHLY_PRICE));
assert.equal(getVipPlanPrice("YEARLY"), Number(process.env.VIP_YEARLY_PRICE));

const monthlyPeriod = calculateVipPeriod("MONTHLY", paidAt, null);
assert.equal(monthlyPeriod.currentPeriodStart.toISOString(), "2026-05-30T00:00:00.000Z");
assert.equal(monthlyPeriod.currentPeriodEnd.toISOString(), "2026-06-29T00:00:00.000Z");

const yearlyPeriod = calculateVipPeriod("YEARLY", paidAt, null);
assert.equal(yearlyPeriod.currentPeriodEnd.toISOString(), "2027-05-30T00:00:00.000Z");

const activeVipExpiresAt = new Date("2026-06-10T00:00:00.000Z");
const renewalPeriod = calculateVipPeriod("MONTHLY", paidAt, activeVipExpiresAt);
assert.equal(renewalPeriod.currentPeriodStart.toISOString(), "2026-06-10T00:00:00.000Z");
assert.equal(renewalPeriod.currentPeriodEnd.toISOString(), "2026-07-10T00:00:00.000Z");

const plan: VipPlan = "MONTHLY";
assert.equal(plan, "MONTHLY");

import assert from "node:assert/strict";

import {
  buildReferralUrl,
  createAffiliateCodeCandidate,
  normalizeReferralCode,
} from "./affiliates";

assert.equal(normalizeReferralCode(" eahub8k2d "), "EAHUB8K2D");
assert.equal(normalizeReferralCode(""), null);
assert.equal(normalizeReferralCode(undefined), null);

const code = createAffiliateCodeCandidate();
assert.match(code, /^[A-Z0-9]{8}$/);

assert.equal(
  buildReferralUrl("https://eahub.app", "zh", "EAHUB8K2D"),
  "https://eahub.app/zh/auth/register?ref=EAHUB8K2D"
);

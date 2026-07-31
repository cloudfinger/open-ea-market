import { randomBytes } from "node:crypto";

export function normalizeReferralCode(code?: string | null) {
  const normalizedCode = code?.trim().toUpperCase();
  return normalizedCode || null;
}

export function createAffiliateCodeCandidate(length = 8) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(length);
  let code = "";

  for (const byte of bytes) {
    code += alphabet[byte % alphabet.length];
  }

  return code;
}

export async function generateUniqueAffiliateCode(
  isCodeTaken: (code: string) => Promise<boolean>
) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = createAffiliateCodeCandidate();
    if (!(await isCodeTaken(code))) {
      return code;
    }
  }

  throw new Error("Unable to generate a unique affiliate code");
}

export function buildReferralUrl(appUrl: string, locale: string, code: string) {
  const normalizedAppUrl = appUrl.replace(/\/$/, "");
  const normalizedLocale = locale === "en" ? "en" : "zh";
  const normalizedCode = normalizeReferralCode(code);

  if (!normalizedCode) {
    throw new Error("Referral code is required");
  }

  return `${normalizedAppUrl}/${normalizedLocale}/auth/register?ref=${encodeURIComponent(
    normalizedCode
  )}`;
}

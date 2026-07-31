import crypto from "crypto";

function getDownloadSecret() {
  const secret = process.env.DOWNLOAD_SECRET;

  if (!secret) {
    throw new Error("DOWNLOAD_SECRET is not set");
  }

  return secret;
}

export function generateDownloadToken(userId: string, productId: string): string {
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
  const payload = `${userId}:${productId}:${expiresAt}`;
  const secret = getDownloadSecret();
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return Buffer.from(`${payload}:${signature}`).toString("base64url");
}

export function verifyDownloadToken(
  token: string,
  userId: string,
  productId: string
): boolean {
  try {
    const decoded = Buffer.from(token, "base64url").toString();
    const parts = decoded.split(":");

    if (parts.length !== 4) return false;

    const [tokenUserId, tokenProductId, expiresAt, signature] = parts;

    // Verify user and product
    if (tokenUserId !== userId || tokenProductId !== productId) return false;

    // Verify expiration
    if (Date.now() > parseInt(expiresAt)) return false;

    // Verify signature
    const payload = `${tokenUserId}:${tokenProductId}:${expiresAt}`;
    const secret = getDownloadSecret();
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    return signature === expectedSignature;
  } catch {
    return false;
  }
}

import crypto from "crypto";

/** İyzico webhook imza doğrulaması için iskelet (resmi algoritma env ile tamamlanır). */
export function verifyIyzicoWebhookSignature(
  body: string,
  signatureHeader: string | null,
  secretKey: string | undefined
): boolean {
  if (!secretKey || !signatureHeader) return false;
  const hmac = crypto.createHmac("sha256", secretKey).update(body).digest("hex");
  const a = Buffer.from(hmac, "utf8");
  const b = Buffer.from(signatureHeader, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function buildMockCheckoutFormToken(paymentId: string): string {
  return `mock_${paymentId}_${Date.now()}`;
}

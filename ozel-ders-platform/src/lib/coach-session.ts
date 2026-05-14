export const COOKIE = "coach_jwt";

const encoder = new TextEncoder();

function getSecret(): string {
  const s =
    process.env.COACH_JWT_SECRET ||
    (process.env.NODE_ENV === "development" ? "development-insecure-do-not-use-in-prod-32" : "");
  if (!s || s.length < 16) {
    throw new Error("COACH_JWT_SECRET eksik veya çok kısa (en az 16 karakter).");
  }
  return s;
}

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return toHex(sig);
}

/** Edge uyumlu basit oturum: `expMs.hexHmac` */
export async function signCoachSession(): Promise<string> {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = String(exp);
  const mac = await hmacSha256Hex(getSecret(), payload);
  return `${payload}.${mac}`;
}

export async function verifyCoachSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return false;
  const exp = Number(payload);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expectedHex = await hmacSha256Hex(getSecret(), payload);
  const m = mac.toLowerCase();
  if (expectedHex.length !== m.length) return false;
  const a = encoder.encode(expectedHex);
  const b = encoder.encode(m);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

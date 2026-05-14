type N8nPayload = Record<string, unknown>;

export async function postN8nWebhook(url: string | undefined, payload: N8nPayload): Promise<void> {
  if (!url) return;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const secret = process.env.N8N_HMAC_SECRET;
  if (secret) {
    const crypto = await import("crypto");
    const body = JSON.stringify(payload);
    const sig = crypto.createHmac("sha256", secret).update(body).digest("hex");
    headers["x-n8n-signature"] = sig;
  }
  await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  }).catch(() => undefined);
}

export function webhookUrls() {
  return {
    onboarding: process.env.N8N_WEBHOOK_ONBOARDING,
    payment: process.env.N8N_WEBHOOK_PAYMENT,
    lessonReminder: process.env.N8N_WEBHOOK_LESSON_REMINDER,
    lessonReport: process.env.N8N_WEBHOOK_LESSON_REPORT,
  };
}

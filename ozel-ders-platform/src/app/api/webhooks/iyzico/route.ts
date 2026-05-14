import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyIyzicoWebhookSignature } from "@/lib/iyzico";
import { postN8nWebhook, webhookUrls } from "@/lib/n8n";

/**
 * İyzico webhook iskeleti.
 * Gerçek projede İyzico’nun gönderdiği imza başlığı ve payload alanları resmi dokümana göre uyarlanmalıdır.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-iyzico-signature");

  const secret = process.env.IYZICO_SECRET_KEY;
  const allowInsecureDev =
    process.env.NODE_ENV !== "production" && process.env.IYZICO_ALLOW_UNSIGNED_DEV === "1";

  const ok =
    allowInsecureDev ||
    (secret ? verifyIyzicoWebhookSignature(raw, signature, secret) : false);

  if (!ok) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const paymentConversationId = String(body.paymentConversationId ?? body.token ?? "");
  if (!paymentConversationId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const payment = await prisma.payment.findFirst({
    where: { OR: [{ id: paymentConversationId }, { iyzicoToken: paymentConversationId }] },
    include: { student: true, coach: true },
  });

  if (payment) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "paid", paidAt: new Date(), iyzicoPaymentId: String(body.paymentId ?? "iyzico") },
    });
    await postN8nWebhook(webhookUrls().payment, {
      event: "payment_paid",
      paymentId: payment.id,
      amountTry: payment.amountTry,
      studentId: payment.studentId,
      studentName: payment.student.fullName,
      parentWhatsapp: payment.student.parentWhatsappE164,
      coachName: payment.coach.name,
      appBaseUrl: process.env.APP_BASE_URL ?? "",
      raw: body,
    });
  }

  return NextResponse.json({ ok: true });
}

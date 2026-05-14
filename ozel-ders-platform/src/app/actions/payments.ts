"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { postN8nWebhook, webhookUrls } from "@/lib/n8n";

export async function confirmMockPaymentAction(formData: FormData) {
  const paymentId = String(formData.get("paymentId") ?? "");
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { student: true, coach: true },
  });
  if (!payment) redirect("/");

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: "paid",
      paidAt: new Date(),
      iyzicoPaymentId: `mock_${payment.id}`,
    },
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
  });

  revalidatePath(`/coach/ogrenci/${payment.studentId}`);
  revalidatePath("/coach");
  redirect(`/coach/ogrenci/${payment.studentId}?odeme=tamam`);
}

"use server";

import { prisma } from "@/lib/prisma";
import { postN8nWebhook, webhookUrls } from "@/lib/n8n";
import { onboardingSchema } from "@/lib/validators";

export type OnboardingState = { error?: string; ok?: boolean };

export async function submitOnboarding(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const parsed = onboardingSchema.safeParse({
    fullName: formData.get("fullName"),
    gradeLevel: formData.get("gradeLevel") || undefined,
    goals: formData.get("goals") || undefined,
    parentName: formData.get("parentName") || undefined,
    parentWhatsappE164: formData.get("parentWhatsappE164"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join(" ") };
  }

  const coach = await prisma.coach.findFirst({ orderBy: { createdAt: "asc" } });
  if (!coach) {
    return { error: "Sistemde eğitmen kaydı yok. Önce seed çalıştırın." };
  }

  const student = await prisma.student.create({
    data: {
      coachId: coach.id,
      fullName: parsed.data.fullName,
      gradeLevel: parsed.data.gradeLevel,
      goals: parsed.data.goals,
      parentName: parsed.data.parentName,
      parentWhatsappE164: parsed.data.parentWhatsappE164,
      onboardingDoneAt: new Date(),
    },
  });

  await postN8nWebhook(webhookUrls().onboarding, {
    event: "student_onboarding_completed",
    studentId: student.id,
    studentName: student.fullName,
    parentWhatsapp: student.parentWhatsappE164,
    parentName: student.parentName,
    coachName: coach.name,
    appBaseUrl: process.env.APP_BASE_URL ?? "",
  });

  return { ok: true };
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCoachSession } from "@/app/actions/coach-auth";
import {
  completeLessonSchema,
  lessonPlanSchema,
  lessonSchema,
  paymentInitSchema,
} from "@/lib/validators";
import { postN8nWebhook, webhookUrls } from "@/lib/n8n";
import { buildMockCheckoutFormToken } from "@/lib/iyzico";

async function requireCoach() {
  const ok = await getCoachSession();
  if (!ok) throw new Error("Yetkisiz");
}

export async function createLessonPlanAction(formData: FormData) {
  await requireCoach();
  const parsed = lessonPlanSchema.safeParse({
    studentId: formData.get("studentId"),
    title: formData.get("title"),
    summary: formData.get("summary"),
    weekStart: formData.get("weekStart"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues.map((i) => i.message).join(" "));
  await prisma.lessonPlan.create({
    data: {
      studentId: parsed.data.studentId,
      title: parsed.data.title,
      summary: parsed.data.summary,
      weekStart: new Date(parsed.data.weekStart),
    },
  });
  revalidatePath(`/coach/ogrenci/${parsed.data.studentId}`);
  revalidatePath("/coach");
}

export async function createLessonAction(formData: FormData) {
  await requireCoach();
  const lessonPlanRaw = String(formData.get("lessonPlanId") ?? "").trim();
  const parsed = lessonSchema.safeParse({
    studentId: formData.get("studentId"),
    lessonPlanId: lessonPlanRaw.length > 0 ? lessonPlanRaw : undefined,
    scheduledAt: formData.get("scheduledAt"),
    topic: formData.get("topic"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues.map((i) => i.message).join(" "));
  const student = await prisma.student.findUnique({ where: { id: parsed.data.studentId } });
  if (!student) throw new Error("Öğrenci bulunamadı.");
  await prisma.lesson.create({
    data: {
      coachId: student.coachId,
      studentId: parsed.data.studentId,
      lessonPlanId: parsed.data.lessonPlanId,
      scheduledAt: new Date(parsed.data.scheduledAt),
      topic: parsed.data.topic,
    },
  });
  revalidatePath(`/coach/ogrenci/${parsed.data.studentId}`);
  revalidatePath("/coach");
}

export async function completeLessonAction(formData: FormData) {
  await requireCoach();
  const lessonId = String(formData.get("lessonId") ?? "");
  const parsed = completeLessonSchema.safeParse({
    reportSummary: formData.get("reportSummary"),
    homeworkTitle: formData.get("homeworkTitle"),
    homeworkDescription: formData.get("homeworkDescription"),
    homeworkDueAt: formData.get("homeworkDueAt") || undefined,
  });
  if (!parsed.success) throw new Error(parsed.error.issues.map((i) => i.message).join(" "));
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { student: true, coach: true },
  });
  if (!lesson) throw new Error("Ders bulunamadı.");

  await prisma.$transaction([
    prisma.lesson.update({
      where: { id: lesson.id },
      data: {
        status: "done",
        reportSummary: parsed.data.reportSummary,
        completedAt: new Date(),
      },
    }),
    prisma.homeworkAssignment.create({
      data: {
        studentId: lesson.studentId,
        lessonId: lesson.id,
        title: parsed.data.homeworkTitle,
        description: parsed.data.homeworkDescription,
        dueAt: parsed.data.homeworkDueAt ? new Date(parsed.data.homeworkDueAt) : null,
      },
    }),
  ]);

  await postN8nWebhook(webhookUrls().lessonReport, {
    event: "lesson_completed",
    lessonId: lesson.id,
    studentId: lesson.studentId,
    studentName: lesson.student.fullName,
    parentWhatsapp: lesson.student.parentWhatsappE164,
    topic: lesson.topic,
    reportSummary: parsed.data.reportSummary,
    homeworkTitle: parsed.data.homeworkTitle,
    coachName: lesson.coach.name,
    appBaseUrl: process.env.APP_BASE_URL ?? "",
  });

  revalidatePath(`/coach/ogrenci/${lesson.studentId}`);
  revalidatePath("/coach");
}

export async function initPaymentAction(formData: FormData) {
  await requireCoach();
  const parsed = paymentInitSchema.safeParse({
    studentId: formData.get("studentId"),
    amountTry: formData.get("amountTry"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues.map((i) => i.message).join(" "));
  const student = await prisma.student.findUnique({ where: { id: parsed.data.studentId } });
  if (!student) throw new Error("Öğrenci bulunamadı.");

  const payment = await prisma.payment.create({
    data: {
      coachId: student.coachId,
      studentId: student.id,
      amountTry: parsed.data.amountTry,
      status: "pending",
      iyzicoToken: buildMockCheckoutFormToken("pending"),
    },
  });

  revalidatePath(`/coach/ogrenci/${student.id}`);
  redirect(`/odeme/mock?paymentId=${encodeURIComponent(payment.id)}`);
}

export async function markHomeworkReviewedAction(formData: FormData) {
  await requireCoach();
  const id = String(formData.get("assignmentId") ?? "");
  await prisma.homeworkAssignment.update({ where: { id }, data: { status: "reviewed" } });
  const hw = await prisma.homeworkAssignment.findUnique({ where: { id } });
  if (hw) revalidatePath(`/coach/ogrenci/${hw.studentId}`);
}

export async function addHomeworkSubmissionAction(formData: FormData) {
  await requireCoach();
  const assignmentId = String(formData.get("assignmentId") ?? "");
  const note = String(formData.get("note") ?? "");
  if (!assignmentId || note.length < 1) throw new Error("Eksik alan.");
  await prisma.homeworkSubmission.create({ data: { assignmentId, note } });
  await prisma.homeworkAssignment.update({ where: { id: assignmentId }, data: { status: "submitted" } });
  const hw = await prisma.homeworkAssignment.findUnique({ where: { id: assignmentId } });
  if (hw) revalidatePath(`/coach/ogrenci/${hw.studentId}`);
}

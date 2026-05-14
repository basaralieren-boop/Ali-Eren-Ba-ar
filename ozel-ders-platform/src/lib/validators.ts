import { z } from "zod";

export const onboardingSchema = z.object({
  fullName: z.string().min(2).max(120),
  gradeLevel: z.string().max(64).optional(),
  goals: z.string().max(2000).optional(),
  parentName: z.string().max(120).optional(),
  parentWhatsappE164: z
    .string()
    .regex(/^\+[1-9]\d{7,14}$/, "WhatsApp numarası E.164 formatında olmalı (ör. +905551112233)."),
});

export const lessonPlanSchema = z.object({
  studentId: z.string().min(1),
  title: z.string().min(1).max(200),
  summary: z.string().min(1).max(4000),
  weekStart: z.string().min(1),
});

export const lessonSchema = z.object({
  studentId: z.string().min(1),
  lessonPlanId: z.string().optional(),
  scheduledAt: z.string().min(1),
  topic: z.string().min(1).max(300),
});

export const completeLessonSchema = z.object({
  reportSummary: z.string().min(1).max(4000),
  homeworkTitle: z.string().min(1).max(200),
  homeworkDescription: z.string().min(1).max(4000),
  homeworkDueAt: z
    .string()
    .optional()
    .transform((v) => (v && v.trim().length > 0 ? v : undefined)),
});

export const homeworkSubmitSchema = z.object({
  assignmentId: z.string().min(1),
  note: z.string().min(1).max(4000),
});

export const paymentInitSchema = z.object({
  studentId: z.string().min(1),
  amountTry: z.coerce.number().int().min(100).max(500_000),
});

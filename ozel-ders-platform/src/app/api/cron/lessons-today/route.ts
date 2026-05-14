import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function auth(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const h = request.headers.get("authorization") ?? "";
  return h === `Bearer ${secret}`;
}

/** n8n Schedule → HTTP Request ile çağrılır; yaklaşan dersleri listeler. */
export async function GET(request: Request) {
  if (!auth(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const soon = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const lessons = await prisma.lesson.findMany({
    where: {
      status: "planned",
      scheduledAt: { gte: now, lte: soon },
    },
    include: { student: true, coach: true },
    orderBy: { scheduledAt: "asc" },
    take: 200,
  });

  return NextResponse.json({
    generatedAt: now.toISOString(),
    window: { from: now.toISOString(), to: soon.toISOString() },
    lessons: lessons.map((l) => ({
      lessonId: l.id,
      scheduledAt: l.scheduledAt.toISOString(),
      topic: l.topic,
      studentName: l.student.fullName,
      parentWhatsapp: l.student.parentWhatsappE164,
      coachName: l.coach.name,
    })),
  });
}

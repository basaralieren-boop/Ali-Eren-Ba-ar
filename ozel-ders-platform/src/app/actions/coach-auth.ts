"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, signCoachSession, verifyCoachSession } from "@/lib/coach-session";

export type CoachLoginState = { error?: string };

export async function loginCoachAction(_prev: CoachLoginState, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const expected = process.env.COACH_DASHBOARD_PASSWORD ?? "demo123";
  if (password !== expected) {
    return { error: "Şifre hatalı." };
  }
  const token = await signCoachSession();
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect("/coach");
}

export async function logoutCoachAction() {
  const jar = await cookies();
  jar.delete(COOKIE);
  redirect("/coach/giris");
}

export async function getCoachSession(): Promise<boolean> {
  const jar = await cookies();
  return verifyCoachSession(jar.get(COOKIE)?.value);
}

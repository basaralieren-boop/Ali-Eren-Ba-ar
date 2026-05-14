import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, verifyCoachSession } from "@/lib/coach-session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/coach")) return NextResponse.next();
  if (pathname.startsWith("/coach/giris")) return NextResponse.next();

  const token = request.cookies.get(COOKIE)?.value;
  const ok = await verifyCoachSession(token);
  if (!ok) {
    const url = request.nextUrl.clone();
    url.pathname = "/coach/giris";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/coach/:path*"],
};

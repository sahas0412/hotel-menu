import { NextResponse } from "next/server";
import { getSessionCookieConfig } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(getSessionCookieConfig(null));
  return res;
}

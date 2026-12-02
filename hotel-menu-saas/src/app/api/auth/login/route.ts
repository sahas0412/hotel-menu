import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieConfig,
  isUsingDefaultPassword,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!verifyPassword(password)) {
      return NextResponse.json(
        { error: "Invalid administrator password." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const res = NextResponse.json({
      authenticated: true,
      usingDefaultPassword: isUsingDefaultPassword(),
    });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 400 }
    );
  }
}

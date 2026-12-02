import { NextResponse } from "next/server";
import { isAdminAuthenticated, isUsingDefaultPassword } from "@/lib/auth";
import { getStorageMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    storageMode: getStorageMode(),
    usingDefaultPassword: authenticated ? isUsingDefaultPassword() : false,
  });
}

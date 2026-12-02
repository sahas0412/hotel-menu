/**
 * @file lib/auth.ts
 * @description Server-side Admin authentication helpers using HMAC-signed HTTP-only cookies.
 *              Protects all Management Panel API endpoints from guest access.
 */

import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "hotel_admin_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getConfiguredPassword(): string {
  const raw = process.env.ADMIN_PASSWORD?.trim();
  return raw && raw.length > 0 ? raw : "admin123";
}

export function isUsingDefaultPassword(): boolean {
  const raw = process.env.ADMIN_PASSWORD?.trim();
  return !raw || raw.length === 0;
}

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "hotel-menu-saas-local-dev-secret"
  );
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyPassword(candidate: string): boolean {
  if (!candidate || typeof candidate !== "string") return false;
  const expectedHash = sha256(getConfiguredPassword());
  const candidateHash = sha256(candidate);
  return crypto.timingSafeEqual(expectedHash, candidateHash);
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(payloadB64)
    .digest("hex");
}

export function createSessionToken(): string {
  const payload = {
    role: "admin",
    exp: Date.now() + SESSION_DURATION_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token?: string | null): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = signPayload(payloadB64);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    return parsed?.role === "admin" && typeof parsed?.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function isAdminAuthenticated(): boolean {
  try {
    const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}

export function requireAdmin(): NextResponse | null {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: "Administrator authentication required." },
      { status: 401 }
    );
  }
  return null;
}

export function getSessionCookieConfig(token: string | null) {
  return {
    name: ADMIN_COOKIE_NAME,
    value: token ?? "",
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: token ? Math.floor(SESSION_DURATION_MS / 1000) : 0,
  };
}

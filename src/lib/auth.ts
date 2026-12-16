import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "omc_session";
const SESSION_PAYLOAD = "oh-my-cost-dashboard-v1";

function getDashboardPassword(): string | null {
  const value = process.env.DASHBOARD_PASSWORD?.trim();
  return value ? value : null;
}

export function isAuthEnabled(): boolean {
  return getDashboardPassword() !== null;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function verifyPasscode(input: string): boolean {
  const expected = getDashboardPassword();
  if (!expected) return true;
  return safeEqual(input.trim(), expected);
}

export function createSessionToken(): string {
  const secret = getDashboardPassword();
  if (!secret) return "";
  return createHmac("sha256", secret).update(SESSION_PAYLOAD).digest("hex");
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!isAuthEnabled()) return true;
  if (!token) return false;
  const expected = createSessionToken();
  return safeEqual(token, expected);
}

export async function isAuthenticatedSession(): Promise<boolean> {
  if (!isAuthEnabled()) return true;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireDashboardAuth(): Promise<NextResponse | null> {
  const ok = await isAuthenticatedSession();
  if (ok) return null;
  return NextResponse.json(
    { error: "กรุณาเข้าสู่ระบบก่อนใช้งาน" },
    { status: 401 },
  );
}

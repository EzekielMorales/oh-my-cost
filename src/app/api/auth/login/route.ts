import { NextResponse } from "next/server";
import {
  createSessionToken,
  isAuthEnabled,
  SESSION_COOKIE_NAME,
  verifyPasscode,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    if (!isAuthEnabled()) {
      return NextResponse.json({ ok: true });
    }

    const body = (await request.json()) as { passcode?: string };
    const passcode = typeof body.passcode === "string" ? body.passcode : "";

    if (!passcode.trim()) {
      return NextResponse.json(
        { error: "กรุณากรอกรหัสผ่าน" },
        { status: 400 },
      );
    }

    if (!verifyPasscode(passcode)) {
      return NextResponse.json(
        { error: "รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง" },
        { status: 401 },
      );
    }

    const token = createSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการเข้าสู่ระบบ" },
      { status: 500 },
    );
  }
}

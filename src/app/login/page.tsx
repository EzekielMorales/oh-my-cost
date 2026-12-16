"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Sparkles } from "lucide-react";
import { FloatingBackground } from "@/components/FloatingBackground";
import { MascotIcon } from "@/components/PaypersMascot";

export default function LoginPage() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "รหัสผ่านไม่ถูกต้อง");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F8FAFC] px-4 py-10 text-zinc-900">
      <FloatingBackground />

      {/* Main Login Card (Taped Notebook Paper) */}
      <div className="relative z-10 w-full max-w-md pt-4">
        {/* Decorative Receipt Backdrop Behind Card */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/login-backdrop.png"
          alt=""
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute top-1/2 left-1/2 z-0 w-[108%] max-w-none -translate-x-1/2 -translate-y-1/2 select-none opacity-85 sm:w-[115%]"
        />

        <div className="notebook-paper relative z-10 rounded-2xl rounded-br-3xl border border-zinc-300/85 p-6 pt-8 pl-8 shadow-[0_4px_10px_rgba(15,23,42,0.05),0_18px_36px_-10px_rgba(15,23,42,0.1)] sm:p-8 sm:pt-10 sm:pl-10">
          {/* Torn Scotch Tape */}
          <div
            aria-hidden="true"
            className="scotch-tape pointer-events-none absolute -top-3.5 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-2 bg-sky-200/80 backdrop-blur-[1px]"
          />
          {/* Subtle folded corner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 rounded-tl-lg border-t border-l border-zinc-300/70 bg-zinc-100/90 shadow-inner"
          />

          {/* Brand Header */}
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <MascotIcon className="h-16 w-16 sm:h-18 sm:w-18" />
              <span className="absolute -top-1 -right-3 rounded-full bg-lime-300 px-2 py-0.5 text-[10px] font-bold text-zinc-900 shadow-xs">
                AI
              </span>
            </div>

            <h1 className="mt-3 text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              เข้าสู่ระบบ Oh My Cost
            </h1>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              กรอกรหัสผ่านเพื่อเข้าดูและจัดการสลิปหลังบ้าน
            </p>
          </div>

          {/* Passcode Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="passcode"
                className="mb-1.5 block text-xs font-semibold text-zinc-700"
              >
                รหัสผ่าน (Passcode)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="passcode"
                  type={showPasscode ? "text" : "password"}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="กรอกรหัสผ่านของคุณ..."
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-zinc-200 bg-white/90 py-3 pr-11 pl-10 text-sm font-medium text-zinc-900 placeholder-zinc-400 shadow-2xs transition focus:border-sky-400 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  aria-label={showPasscode ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                  className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                >
                  {showPasscode ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !passcode.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังตรวจสอบ...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-lime-400" />
                  เข้าสู่ Dashboard
                </>
              )}
            </button>
          </form>

          {/* Footer Note */}
          <div className="mt-5 flex items-center justify-between border-t border-zinc-200/70 pt-4 text-xs text-zinc-500">
            <span>LINE Webhook ยังทำงานปกติ</span>
            <span>จดจำการเข้าสู่ระบบ 30 วัน</span>
          </div>
        </div>
      </div>
    </div>
  );
}

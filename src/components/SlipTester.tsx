"use client";

import { useEffect, useState, type ChangeEvent, type ClipboardEvent, type DragEvent } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Loader2,
  Receipt,
  Settings2,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { ParseSlipResponse } from "@/lib/types";

interface SlipTesterProps {
  defaultNames: string;
  defaultSuffixes: string;
}

function formatBaht(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) return "-";
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
  }).format(amount);
}

export function SlipTester({ defaultNames, defaultSuffixes }: SlipTesterProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");

  const [myNames, setMyNames] = useState(defaultNames);
  const [mySuffixes, setMySuffixes] = useState(defaultSuffixes);
  const [showSettings, setShowSettings] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ParseSlipResponse | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleSelectFile(nextFile: File | null) {
    setError(null);
    setResult(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    if (!nextFile) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    setFile(nextFile);
    setPreviewUrl(URL.createObjectURL(nextFile));
  }

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    handleSelectFile(selected);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    if (dropped) handleSelectFile(dropped);
  }

  function onPaste(e: ClipboardEvent<HTMLDivElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const pastedFile = item.getAsFile();
        if (pastedFile) {
          handleSelectFile(pastedFile);
          break;
        }
      }
    }
  }

  async function handleAnalyze() {
    if (!file) {
      setError("กรุณาเลือกรูปสลิปก่อนครับ");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (caption.trim()) formData.append("caption", caption.trim());
      formData.append("names", myNames);
      formData.append("suffixes", mySuffixes);

      const response = await fetch("/api/parse-slip", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as ParseSlipResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "ไม่สามารถอ่านสลิปได้");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาดที่ไม่คาดคิด");
    } finally {
      setIsLoading(false);
    }
  }

  const isDeposit = result?.classification.transactionType === "deposit_to_me";

  return (
    <div
      onPaste={onPaste}
      className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-emerald-500/30"
    >
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Phase 1 — Slip Parser Playground
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Oh My Cost
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              โยนรูปสลิปเพื่อทดสอบการอ่านข้อมูลด้วย Gemini และแยก{" "}
              <span className="text-emerald-400">เงินฝากคุณ</span> vs{" "}
              <span className="text-amber-400">รายจ่ายเพื่อน</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
          >
            <Settings2 className="h-4 w-4 text-zinc-400" />
            ตั้งค่าบัญชีของคุณ
            {showSettings ? (
              <ChevronUp className="h-4 w-4 text-zinc-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-zinc-500" />
            )}
          </button>
        </header>

        {showSettings && (
          <section className="mb-6 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="text-sm font-semibold text-white">
              โปรไฟล์บัญชีของคุณ (ใช้เช็คว่าสลิปนี้โอนเข้าบัญชีคุณหรือไม่)
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              คั่นหลายค่าด้วยเครื่องหมายจุลภาค (,) ระบบจะตัดคำนำหน้าชื่อเช่น นาย / น.ส. ให้อัตโนมัติ (ตั้งค่าเริ่มต้นถาวรได้ที่{" "}
              <code className="text-zinc-300">.env.local</code>)
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  ชื่อบัญชีของคุณ (ไทย / อังกฤษ)
                </label>
                <input
                  type="text"
                  value={myNames}
                  onChange={(e) => setMyNames(e.target.value)}
                  placeholder="สมชาย ใจดี, SOMCHAI JAIDEE"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  เลขท้ายบัญชี / พร้อมเพย์ (3-4 หลัก)
                </label>
                <input
                  type="text"
                  value={mySuffixes}
                  onChange={(e) => setMySuffixes(e.target.value)}
                  placeholder="1234, 5678"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">1. อัปโหลดรูปสลิป</h2>
              {file && (
                <button
                  type="button"
                  onClick={() => handleSelectFile(null)}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  ล้างรูป
                </button>
              )}
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={`flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 transition ${
                isDragging
                  ? "border-emerald-400 bg-emerald-500/10"
                  : "border-zinc-700 bg-zinc-950/60 hover:border-zinc-600"
              }`}
            >
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onFileInputChange}
                className="hidden"
              />
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Slip preview"
                  className="max-h-72 rounded-lg object-contain"
                />
              ) : (
                <div className="text-center">
                  <ImagePlus className="mx-auto h-10 w-10 text-zinc-500" />
                  <p className="mt-3 text-sm font-medium text-zinc-200">
                    คลิกเลือกไฟล์, ลากรูปมาวาง, หรือกด Ctrl+V วางรูป
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    รองรับ PNG, JPG, WEBP (ไม่เกิน 10 MB)
                  </p>
                </div>
              )}
            </label>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                แคปชั่นเพิ่มเติม (ไม่บังคับ — เช่น &quot;ค่าข้าว&quot;, &quot;โอนฝากไว้&quot;)
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="ช่วยให้ AI เดารายละเอียด/หมวดหมู่ได้แม่นขึ้น"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={!file || isLoading}
              onClick={handleAnalyze}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังให้ Gemini อ่านสลิป...
                </>
              ) : (
                <>
                  <Receipt className="h-4 w-4" />
                  วิเคราะห์สลิปเลย
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <h2 className="mb-3 text-sm font-semibold text-white">
              2. ผลลัพธ์จาก AI + การแยกประเภท
            </h2>

            {!result ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-6 text-center text-zinc-500">
                <Receipt className="h-10 w-10 text-zinc-700" />
                <p className="mt-3 text-sm">
                  อัปโหลดสลิปทางซ้ายแล้วกด &quot;วิเคราะห์สลิปเลย&quot;
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div
                  className={`rounded-xl border p-4 ${
                    isDeposit
                      ? "border-emerald-500/30 bg-emerald-500/10"
                      : "border-amber-500/30 bg-amber-500/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        isDeposit
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {isDeposit ? (
                        <ArrowDownLeft className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      )}
                      {result.classification.label} (
                      {result.classification.transactionType})
                    </span>
                    <span className="rounded-lg bg-zinc-950/60 px-2.5 py-1 text-xs text-zinc-300">
                      หมวด: {result.parsed.suggested_category}
                    </span>
                  </div>

                  <div className="mt-3 text-3xl font-bold tracking-tight text-white">
                    {formatBaht(result.parsed.amount)}
                  </div>

                  {result.classification.matchedBy ? (
                    <p className="mt-1 text-xs text-emerald-300/90">
                      เงื่อนไขที่ตรง: {result.classification.matchedBy}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-amber-300/90">
                      ผู้รับไม่ตรงกับบัญชีของคุณ → บันทึกเป็นรายจ่ายเพื่อน
                    </p>
                  )}
                </div>

                <dl className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm">
                  <div>
                    <dt className="text-xs text-zinc-500">วันที่ / เวลา</dt>
                    <dd className="mt-0.5 font-medium text-zinc-200">
                      {result.parsed.date ?? "-"}{" "}
                      {result.parsed.time ? `(${result.parsed.time})` : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">บันทึกช่วยจำ (Memo)</dt>
                    <dd className="mt-0.5 font-medium text-zinc-200">
                      {result.parsed.memo ?? "-"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">ผู้โอน</dt>
                    <dd className="mt-0.5 font-medium text-zinc-200">
                      {result.parsed.sender_name ?? "-"}
                    </dd>
                    <dd className="text-xs text-zinc-400">
                      {result.parsed.sender_bank ?? ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">ผู้รับ</dt>
                    <dd className="mt-0.5 font-medium text-zinc-200">
                      {result.parsed.receiver_name ?? "-"}
                    </dd>
                    <dd className="text-xs text-zinc-400">
                      {[
                        result.parsed.receiver_bank,
                        result.parsed.receiver_account,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "-"}
                    </dd>
                  </div>
                </dl>

                {result.parsed.confidence_note && (
                  <p className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-2.5 text-xs text-zinc-400">
                    หมายเหตุจาก AI: {result.parsed.confidence_note}
                  </p>
                )}

                <div>
                  <button
                    type="button"
                    onClick={() => setShowRawJson((prev) => !prev)}
                    className="text-xs font-medium text-zinc-400 underline-offset-4 hover:text-zinc-200 hover:underline"
                  >
                    {showRawJson ? "ซ่อน Raw JSON" : "ดู Raw JSON"}
                  </button>
                  {showRawJson && (
                    <pre className="mt-2 max-h-60 overflow-auto rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-300">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

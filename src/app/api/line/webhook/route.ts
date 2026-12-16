import { NextResponse } from "next/server";
import {
  buildHelpTextMessage,
  buildRecentListTextMessage,
  buildSlipFlexMessage,
  buildSummaryTextMessage,
  downloadLineImage,
  isLineConfigured,
  type LineWebhookEvent,
  type LineWebhookPayload,
  replyLineMessage,
  verifyLineSignature,
} from "@/lib/line";
import {
  ALLOWED_SLIP_MIME_TYPES,
  computeTransactionSummary,
  MAX_SLIP_FILE_SIZE_BYTES,
  processLineSlip,
} from "@/lib/slip-processor";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { TransactionRow } from "@/lib/types";

async function handleImageEvent(event: LineWebhookEvent): Promise<void> {
  const messageId = event.message?.id;
  if (!messageId) return;

  const { buffer, mimeType } = await downloadLineImage(messageId);

  if (!ALLOWED_SLIP_MIME_TYPES.has(mimeType)) {
    if (event.replyToken) {
      await replyLineMessage(event.replyToken, [
        {
          type: "text",
          text: "รองรับเฉพาะไฟล์รูปภาพ PNG, JPG หรือ WEBP เท่านั้นครับ",
        },
      ]);
    }
    return;
  }

  if (buffer.byteLength > MAX_SLIP_FILE_SIZE_BYTES) {
    if (event.replyToken) {
      await replyLineMessage(event.replyToken, [
        {
          type: "text",
          text: "ขนาดไฟล์รูปใหญ่เกิน 10 MB กรุณาส่งรูปที่ขนาดเล็กลงครับ",
        },
      ]);
    }
    return;
  }

  const result = await processLineSlip({ buffer, mimeType });

  if (!event.replyToken) return;

  if (!result.saved) {
    if (result.duplicate) {
      const dup = result.duplicate;
      const dateTime = [dup.tx_date, dup.tx_time].filter(Boolean).join(" ");
      await replyLineMessage(event.replyToken, [
        {
          type: "text",
          text: [
            "⚠️ สลิปนี้เคยบันทึกเข้าระบบไปแล้วครับ (ไม่ได้บวกยอดซ้ำ)",
            `• ยอด: ฿${dup.amount.toFixed(2)}`,
            `• วันเวลา: ${dateTime || "-"}`,
            `• ผู้รับ: ${dup.receiver_name ?? "-"}`,
          ].join("\n"),
        },
      ]);
      return;
    }

    const note =
      result.parsed.confidence_note ||
      "รูปนี้ไม่น่าจะใช่สลิปโอนเงินนะครับ ลองส่งรูปสลิปใหม่อีกครั้งได้เลย";
    await replyLineMessage(event.replyToken, [{ type: "text", text: note }]);
    return;
  }

  await replyLineMessage(event.replyToken, [
    buildSlipFlexMessage(result.transaction, result.classification.label),
  ]);
}

async function handleTextEvent(event: LineWebhookEvent): Promise<void> {
  const rawText = event.message?.text?.trim();
  if (!rawText || !event.replyToken) return;

  const normalized = rawText.toLowerCase();

  if (
    normalized === "สรุป" ||
    normalized === "ยอด" ||
    normalized === "summary"
  ) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("transactions")
      .select("amount, transaction_type");

    if (error) {
      throw new Error(error.message);
    }

    const summary = computeTransactionSummary(
      (data ?? []) as Pick<TransactionRow, "amount" | "transaction_type">[],
    );
    await replyLineMessage(event.replyToken, [
      buildSummaryTextMessage(summary),
    ]);
    return;
  }

  if (normalized === "ล่าสุด" || normalized === "recent") {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .order("tx_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      throw new Error(error.message);
    }

    const rows = (data ?? []).map((row) => ({
      ...row,
      amount: Number(row.amount) || 0,
    })) as TransactionRow[];

    await replyLineMessage(event.replyToken, [
      buildRecentListTextMessage(rows),
    ]);
    return;
  }

  if (
    normalized === "วิธีใช้" ||
    normalized === "ช่วยเหลือ" ||
    normalized === "help" ||
    normalized === "?"
  ) {
    await replyLineMessage(event.replyToken, [buildHelpTextMessage()]);
  }
}

async function processWebhookEvent(event: LineWebhookEvent): Promise<void> {
  if (event.type !== "message" || !event.message) return;

  try {
    if (event.message.type === "image") {
      await handleImageEvent(event);
    } else if (event.message.type === "text") {
      await handleTextEvent(event);
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการประมวลผล";
    console.error("[LINE Webhook Error]", message);

    if (event.replyToken) {
      await replyLineMessage(event.replyToken, [
        {
          type: "text",
          text: `⚠️ ไม่สามารถดำเนินการได้: ${message}`,
        },
      ]).catch((replyErr) => {
        console.error("[LINE Reply Error]", replyErr);
      });
    }
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "oh-my-cost-line-webhook",
    configured: isLineConfigured(),
  });
}

export async function POST(request: Request) {
  if (!isLineConfigured()) {
    return NextResponse.json(
      { error: "ยังไม่ได้ตั้งค่า LINE_CHANNEL_SECRET หรือ LINE_CHANNEL_ACCESS_TOKEN" },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-line-signature");

  if (!verifyLineSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: LineWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as LineWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const events = Array.isArray(payload.events) ? payload.events : [];
  if (events.length === 0) {
    return NextResponse.json({ ok: true });
  }

  await Promise.allSettled(events.map((event) => processWebhookEvent(event)));

  return NextResponse.json({ ok: true });
}

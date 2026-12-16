import { createHmac, timingSafeEqual } from "node:crypto";
import type { DashboardSummary, TransactionRow } from "@/lib/types";

export interface LineWebhookEvent {
  type: string;
  replyToken?: string;
  timestamp: number;
  mode?: string;
  source?: {
    type: "user" | "group" | "room";
    userId?: string;
    groupId?: string;
    roomId?: string;
  };
  message?: {
    id: string;
    type: string;
    text?: string;
  };
}

export interface LineWebhookPayload {
  destination?: string;
  events: LineWebhookEvent[];
}

export type LineMessage =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "flex";
      altText: string;
      contents: Record<string, unknown>;
    };

export function isLineConfigured(): boolean {
  return Boolean(
    process.env.LINE_CHANNEL_SECRET && process.env.LINE_CHANNEL_ACCESS_TOKEN,
  );
}

function getLineCredentials(): {
  channelSecret: string;
  channelAccessToken: string;
} {
  const channelSecret = process.env.LINE_CHANNEL_SECRET;
  const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;

  if (!channelSecret || !channelAccessToken) {
    throw new Error(
      "ยังไม่ได้ตั้งค่า LINE_CHANNEL_SECRET หรือ LINE_CHANNEL_ACCESS_TOKEN",
    );
  }

  return { channelSecret, channelAccessToken };
}

/**
 * Verifies the `x-line-signature` header using HMAC-SHA256 and timing-safe comparison.
 */
export function verifyLineSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  if (!signatureHeader) return false;

  const { channelSecret } = getLineCredentials();
  const expectedDigest = createHmac("sha256", channelSecret)
    .update(rawBody, "utf8")
    .digest();

  const receivedDigest = Buffer.from(signatureHeader.trim(), "base64");
  if (expectedDigest.length !== receivedDigest.length) {
    return false;
  }

  return timingSafeEqual(expectedDigest, receivedDigest);
}

/**
 * Downloads an image message's binary content from the LINE Data API.
 */
export async function downloadLineImage(messageId: string): Promise<{
  buffer: Buffer;
  mimeType: string;
}> {
  const { channelAccessToken } = getLineCredentials();
  const response = await fetch(
    `https://api-data.line.me/v2/bot/message/${encodeURIComponent(messageId)}/content`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${channelAccessToken}`,
      },
    },
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `ดาวน์โหลดรูปจาก LINE ไม่สำเร็จ (${response.status}): ${errText || response.statusText}`,
    );
  }

  const contentTypeHeader = response.headers.get("content-type") ?? "image/jpeg";
  const mimeType = contentTypeHeader.split(";")[0].trim().toLowerCase();
  const normalizedMime = mimeType === "image/jpg" ? "image/jpeg" : mimeType;

  const arrayBuffer = await response.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    mimeType: normalizedMime,
  };
}

/**
 * Sends reply messages to LINE using a `replyToken`.
 */
export async function replyLineMessage(
  replyToken: string,
  messages: LineMessage[],
): Promise<void> {
  if (!replyToken || messages.length === 0) return;

  const { channelAccessToken } = getLineCredentials();
  const response = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${channelAccessToken}`,
    },
    body: JSON.stringify({
      replyToken,
      messages: messages.slice(0, 5),
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `ส่งข้อความตอบกลับ LINE ไม่สำเร็จ (${response.status}): ${errText || response.statusText}`,
    );
  }
}

function formatBaht(amount: number): string {
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function makeDetailRow(label: string, value: string): Record<string, unknown> {
  return {
    type: "box",
    layout: "baseline",
    spacing: "sm",
    contents: [
      {
        type: "text",
        text: label,
        color: "#64748B",
        size: "xs",
        flex: 2,
      },
      {
        type: "text",
        text: value,
        wrap: true,
        color: "#0F172A",
        size: "xs",
        weight: "bold",
        flex: 5,
      },
    ],
  };
}

export function buildSlipFlexMessage(
  tx: TransactionRow,
  classificationLabel: string,
): LineMessage {
  const isDeposit = tx.transaction_type === "deposit_to_me";
  const accentColor = isDeposit ? "#059669" : "#D97706";
  const badgeEmoji = isDeposit ? "💰" : "💸";
  const amountFormatted = `฿${formatBaht(tx.amount)}`;

  const dateTimeText =
    [tx.tx_date, tx.tx_time].filter(Boolean).join(" ") || "ไม่ระบุวันเวลา";
  const senderText =
    [tx.sender_name, tx.sender_bank ? `(${tx.sender_bank})` : null]
      .filter(Boolean)
      .join(" ") || "-";
  const receiverText =
    [
      tx.receiver_name,
      tx.receiver_account,
      tx.receiver_bank ? `(${tx.receiver_bank})` : null,
    ]
      .filter(Boolean)
      .join(" ") || "-";

  const detailRows: Record<string, unknown>[] = [
    makeDetailRow("หมวดหมู่", tx.category),
    makeDetailRow("วันเวลา", dateTimeText),
    makeDetailRow("ผู้โอน", senderText),
    makeDetailRow("ผู้รับ", receiverText),
  ];

  if (tx.matched_by) {
    detailRows.push(makeDetailRow("จับคู่", tx.matched_by));
  }
  if (tx.memo) {
    detailRows.push(makeDetailRow("บันทึก", tx.memo));
  }
  if (tx.confidence_note) {
    detailRows.push(makeDetailRow("หมายเหตุ", tx.confidence_note));
  }

  return {
    type: "flex",
    altText: `${badgeEmoji} ${classificationLabel} ${amountFormatted} (${tx.category})`,
    contents: {
      type: "bubble",
      size: "kilo",
      header: {
        type: "box",
        layout: "vertical",
        backgroundColor: accentColor,
        paddingAll: "14px",
        contents: [
          {
            type: "text",
            text: `${badgeEmoji} ${classificationLabel}`,
            color: "#FFFFFF",
            size: "xs",
            weight: "bold",
          },
          {
            type: "text",
            text: amountFormatted,
            color: "#FFFFFF",
            size: "xxl",
            weight: "bold",
            margin: "xs",
          },
        ],
      },
      body: {
        type: "box",
        layout: "vertical",
        spacing: "sm",
        paddingAll: "14px",
        contents: detailRows,
      },
      footer: {
        type: "box",
        layout: "vertical",
        paddingAll: "10px",
        contents: [
          {
            type: "text",
            text: "บันทึกเข้าระบบแล้ว · Oh My Cost",
            size: "xxs",
            color: "#94A3B8",
            align: "center",
          },
        ],
      },
    },
  };
}

export function buildSummaryTextMessage(summary: DashboardSummary): LineMessage {
  const lines = [
    "📊 สรุปยอด Oh My Cost",
    `💰 เงินฝากคุณ: ฿${formatBaht(summary.totalDeposit)} (${summary.depositCount} รายการ)`,
    `💸 รายจ่ายเพื่อน: ฿${formatBaht(summary.totalExpense)} (${summary.expenseCount} รายการ)`,
    `🧾 คงเหลือสุทธิ: ฿${formatBaht(summary.netBalance)}`,
  ];

  return {
    type: "text",
    text: lines.join("\n"),
  };
}

export function buildRecentListTextMessage(rows: TransactionRow[]): LineMessage {
  if (rows.length === 0) {
    return {
      type: "text",
      text: "ยังไม่มีรายการสลิปในระบบเลย ลองส่งรูปสลิปโอนเงินมาได้เลยครับ 📸",
    };
  }

  const lines = rows.map((tx, idx) => {
    const icon = tx.transaction_type === "deposit_to_me" ? "💰" : "💸";
    const dateStr = tx.tx_date ?? "-";
    const receiver = tx.receiver_name ?? tx.category;
    return `${idx + 1}. ${icon} ฿${formatBaht(tx.amount)} · ${receiver} (${dateStr})`;
  });

  return {
    type: "text",
    text: `🕒 รายการล่าสุด ${rows.length} รายการ\n${lines.join("\n")}`,
  };
}

export function buildHelpTextMessage(): LineMessage {
  return {
    type: "text",
    text: [
      "🤖 เลขาส่วนตัว Oh My Cost",
      "• ส่งรูปสลิปโอนเงินมาได้เลย ระบบจะอ่านด้วย AI แยกเงินฝากคุณ/รายจ่ายเพื่อน และบันทึกให้อัตโนมัติ",
      "• พิมพ์ \"สรุป\" หรือ \"ยอด\" เพื่อดูยอดรวมทั้งหมด",
      "• พิมพ์ \"ล่าสุด\" เพื่อดู 5 รายการล่าสุด",
    ].join("\n"),
  };
}

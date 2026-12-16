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

function getPublicBaseUrl(): string | null {
  const candidates = [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const trimmed = raw.trim().replace(/\/+$/, "");
    if (trimmed.startsWith("https://")) {
      return trimmed;
    }
  }
  return null;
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
  const badgeBgColor = isDeposit ? "#22C55E" : "#EF4444";
  const badgeText = isDeposit
    ? `↑ ${classificationLabel}`
    : `↓ ${classificationLabel}`;
  const amountColor = isDeposit ? "#16A34A" : "#DC2626";
  const sign = isDeposit ? "+" : "-";
  const amountText = `${sign}${formatBaht(tx.amount)} THB`;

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

  const primaryRows: Record<string, unknown>[] = [
    makeDetailRow("วันเวลา", dateTimeText),
    makeDetailRow("หมวดหมู่", tx.category),
    makeDetailRow("ผู้โอน", senderText),
    makeDetailRow("ผู้รับ", receiverText),
  ];

  const secondaryRows: Record<string, unknown>[] = [];
  if (tx.matched_by) {
    secondaryRows.push(makeDetailRow("จับคู่", tx.matched_by));
  }
  if (tx.memo) {
    secondaryRows.push(makeDetailRow("โน้ต", tx.memo));
  }
  if (tx.confidence_note) {
    secondaryRows.push(makeDetailRow("หมายเหตุ", tx.confidence_note));
  }

  const bodyContents: Record<string, unknown>[] = [
    {
      type: "text",
      text: amountText,
      color: amountColor,
      size: "xxl",
      weight: "bold",
    },
    {
      type: "separator",
      color: "#E2E8F0",
    },
    {
      type: "box",
      layout: "vertical",
      spacing: "sm",
      contents: primaryRows,
    },
  ];

  if (secondaryRows.length > 0) {
    bodyContents.push(
      {
        type: "separator",
        color: "#E2E8F0",
      },
      {
        type: "box",
        layout: "vertical",
        spacing: "sm",
        contents: secondaryRows,
      },
    );
  }

  const baseUrl = getPublicBaseUrl();
  const mascotPath = isDeposit
    ? "/images/line-mascot-deposit.png"
    : "/images/line-mascot-expense.png";

  const headerContents: Record<string, unknown>[] = [
    {
      type: "box",
      layout: "horizontal",
      alignItems: "center",
      spacing: "sm",
      flex: 1,
      paddingBottom: "12px",
      contents: [
        {
          type: "text",
          text: "✅ บันทึกสำเร็จ",
          color: "#111827",
          size: "md",
          weight: "bold",
          flex: 0,
        },
        {
          type: "box",
          layout: "vertical",
          backgroundColor: badgeBgColor,
          cornerRadius: "99px",
          paddingStart: "10px",
          paddingEnd: "10px",
          paddingTop: "3px",
          paddingBottom: "3px",
          flex: 0,
          contents: [
            {
              type: "text",
              text: badgeText,
              color: "#FFFFFF",
              size: "xxs",
              weight: "bold",
            },
          ],
        },
      ],
    },
  ];

  if (baseUrl) {
    headerContents.push({
      type: "image",
      url: `${baseUrl}${mascotPath}`,
      size: "sm",
      aspectRatio: "4:3",
      aspectMode: "fit",
      align: "end",
      gravity: "bottom",
      flex: 0,
    });
  }

  const footerContents: Record<string, unknown>[] = [];
  if (tx.slip_image_url && tx.slip_image_url.startsWith("https://")) {
    footerContents.push({
      type: "button",
      style: "link",
      height: "sm",
      color: "#1E3A8A",
      action: {
        type: "uri",
        label: "📄 ดูรูปสลิป",
        uri: tx.slip_image_url,
      },
    });
  }

  if (baseUrl) {
    if (footerContents.length > 0) {
      footerContents.push({ type: "separator", color: "#E2E8F0" });
    }
    footerContents.push({
      type: "button",
      style: "link",
      height: "sm",
      color: "#0F172A",
      action: {
        type: "uri",
        label: "📊 เปิด Dashboard",
        uri: baseUrl,
      },
    });
  }

  footerContents.push({
    type: "text",
    text: "Oh My Cost · AI Slip Tracker",
    size: "xxs",
    color: "#94A3B8",
    align: "center",
    margin: footerContents.length > 0 ? "xs" : "none",
  });

  return {
    type: "flex",
    altText: `✅ ${classificationLabel} ${amountText} (${tx.category})`,
    contents: {
      type: "bubble",
      size: "mega",
      header: {
        type: "box",
        layout: "horizontal",
        alignItems: "flex-end",
        backgroundColor: "#E9FBE5",
        paddingTop: "12px",
        paddingBottom: "0px",
        paddingStart: "14px",
        paddingEnd: "8px",
        contents: headerContents,
      },
      body: {
        type: "box",
        layout: "vertical",
        backgroundColor: "#FFFFFF",
        spacing: "md",
        paddingAll: "16px",
        contents: bodyContents,
      },
      footer: {
        type: "box",
        layout: "vertical",
        backgroundColor: "#FFFFFF",
        spacing: "xs",
        paddingTop: "4px",
        paddingBottom: "12px",
        paddingStart: "12px",
        paddingEnd: "12px",
        contents: footerContents,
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

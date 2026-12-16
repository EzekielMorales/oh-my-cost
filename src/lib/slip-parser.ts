import { GoogleGenAI } from "@google/genai";
import { SLIP_CATEGORIES, type ParsedSlip } from "./types";

const SLIP_PARSER_MODELS = ["gemini-3.5-flash-lite", "gemini-4-hydrogen"] as const;

const SLIP_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    is_slip: {
      type: "boolean",
      description:
        "True ONLY if the image is a genuine single bank transfer slip, PromptPay slip, e-wallet payment slip, or payment receipt. False for dashboards, transaction lists, chat screenshots, photos, or non-slip images.",
    },
    date: {
      type: ["string", "null"],
      description: "Transfer date in YYYY-MM-DD format (Gregorian calendar, convert Thai Buddhist year 25xx to 20xx if shown).",
    },
    time: {
      type: ["string", "null"],
      description: "Transfer time in HH:MM format (24-hour).",
    },
    amount: {
      type: ["number", "null"],
      description: "Transfer amount in THB as a number without currency symbol or commas.",
    },
    sender_name: {
      type: ["string", "null"],
      description: "Exact sender name shown on the slip.",
    },
    sender_bank: {
      type: ["string", "null"],
      description: "Sender bank name or abbreviation (e.g. KBANK, SCB, BBL, KTB, BAY, PromptPay).",
    },
    receiver_name: {
      type: ["string", "null"],
      description: "Exact receiver/recipient name shown on the slip.",
    },
    receiver_account: {
      type: ["string", "null"],
      description: "Masked or visible receiver account number or PromptPay ID exactly as shown on the slip.",
    },
    receiver_bank: {
      type: ["string", "null"],
      description: "Receiver bank name or PromptPay.",
    },
    memo: {
      type: ["string", "null"],
      description: "Transfer memo / note on the slip if present.",
    },
    suggested_category: {
      type: "string",
      enum: [...SLIP_CATEGORIES],
      description: "Best matching expense/transfer category in Thai.",
    },
    confidence_note: {
      type: ["string", "null"],
      description: "Short note in Thai if any field was blurry, missing, or inferred from caption.",
    },
  },
  required: [
    "is_slip",
    "date",
    "time",
    "amount",
    "sender_name",
    "sender_bank",
    "receiver_name",
    "receiver_account",
    "receiver_bank",
    "memo",
    "suggested_category",
    "confidence_note",
  ],
  additionalProperties: false,
} as const;

const SYSTEM_INSTRUCTION = `You are a precise Thai bank transfer slip parser for a personal accounting assistant named "Oh My Cost".
First, determine whether the image is genuinely a single payment/transfer slip or receipt (is_slip).
Rules:
- Set is_slip = true ONLY for an actual single bank transfer slip, PromptPay slip, e-wallet slip, or store receipt.
- Set is_slip = false for general photos, memes, chat screenshots, spreadsheets, or app/website dashboards and transaction summary screens (including screenshots of "Oh My Cost" itself), even if they contain numbers, dates, or names.
- If is_slip = false, set date, time, amount, sender_name, sender_bank, receiver_name, receiver_account, receiver_bank, and memo to null, and explain briefly in Thai in confidence_note.
- If is_slip = true:
  - Convert Thai Buddhist Era years (e.g. 2569 -> 2026) into Gregorian YYYY-MM-DD.
  - Keep Thai/English names and masked account numbers accurate to what is visible on the slip.
  - If the user also provides a caption (e.g. "ค่าข้าว"), use it together with the receiver name and memo to choose the best suggested_category.`;

export async function parseSlipWithGemini(params: {
  imageBase64: string;
  mimeType: string;
  caption?: string;
  knownNames?: string[];
}): Promise<ParsedSlip> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("ยังไม่ได้ตั้งค่า GEMINI_API_KEY ในไฟล์ .env.local");
  }

  const ai = new GoogleGenAI({ apiKey });

  const hints: string[] = [];
  if (params.caption?.trim()) {
    hints.push(`แคปชั่นที่แนบมา: "${params.caption.trim()}"`);
  }
  if (params.knownNames && params.knownNames.length > 0) {
    hints.push(
      `หมายเหตุตัวสะกดชื่อเจ้าของบัญชีในระบบ (หากชื่อบนสลิปคล้ายคลึงแต่ฟอนต์ไม่ชัด ให้ยึดตัวสะกดนี้): ${params.knownNames.join(", ")}`,
    );
  }

  const promptText =
    hints.length > 0
      ? `อ่านข้อมูลจากสลิปโอนเงินนี้และจัดหมวดหมู่ให้หน่อย\n${hints.join("\n")}`
      : "อ่านข้อมูลจากสลิปโอนเงินนี้และจัดหมวดหมู่ให้หน่อย";

  let lastError: unknown;

  for (const model of SLIP_PARSER_MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model,
        system_instruction: SYSTEM_INSTRUCTION,
        store: false,
        input: [
          { type: "text", text: promptText },
          {
            type: "image",
            data: params.imageBase64,
            mime_type: params.mimeType,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: SLIP_RESPONSE_SCHEMA,
        },
      });

      const rawText = interaction.output_text;
      if (!rawText) {
        throw new Error("Gemini ไม่ได้ส่งข้อมูล JSON กลับมา");
      }

      return JSON.parse(rawText) as ParsedSlip;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("ไม่สามารถเชื่อมต่อ Gemini API ได้ในขณะนี้");
}

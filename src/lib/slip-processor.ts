import { classifySlip } from "@/lib/account-matcher";
import { parseSlipWithGemini } from "@/lib/slip-parser";
import {
  deleteSlipImage,
  getAccountProfile,
  getSupabaseAdmin,
  uploadSlipImage,
} from "@/lib/supabase-admin";
import type {
  ClassificationResult,
  DashboardSummary,
  ParsedSlip,
  TransactionRow,
} from "@/lib/types";

export const MAX_SLIP_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_SLIP_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export function normalizeSlipMimeType(mimeType: string): string {
  return mimeType === "image/jpg" ? "image/jpeg" : mimeType;
}

export function computeTransactionSummary(
  rows: Pick<TransactionRow, "amount" | "transaction_type">[],
): DashboardSummary {
  let totalDeposit = 0;
  let totalExpense = 0;
  let depositCount = 0;
  let expenseCount = 0;

  for (const row of rows) {
    const amount = Number(row.amount) || 0;
    if (row.transaction_type === "deposit_to_me") {
      totalDeposit += amount;
      depositCount += 1;
    } else {
      totalExpense += amount;
      expenseCount += 1;
    }
  }

  return {
    totalDeposit,
    totalExpense,
    netBalance: totalDeposit - totalExpense,
    depositCount,
    expenseCount,
  };
}

export function isValidParsedSlip(parsed: ParsedSlip): boolean {
  if (!parsed.is_slip) return false;
  return Boolean(
    parsed.amount !== null &&
      parsed.amount > 0 &&
      (parsed.sender_name || parsed.receiver_name || parsed.date),
  );
}

function normalizePartyName(name: string | null | undefined): string {
  return (name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

export async function findDuplicateTransaction(
  parsed: ParsedSlip,
): Promise<TransactionRow | null> {
  if (!parsed.date || parsed.amount === null) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  let query = supabase
    .from("transactions")
    .select("*")
    .eq("tx_date", parsed.date)
    .eq("amount", parsed.amount);

  if (parsed.time) {
    query = query.eq("tx_time", parsed.time);
  }

  const { data, error } = await query.limit(5);
  if (error || !data || data.length === 0) {
    return null;
  }

  const parsedReceiver = normalizePartyName(parsed.receiver_name);
  const parsedSender = normalizePartyName(parsed.sender_name);

  for (const raw of data) {
    const row = {
      ...raw,
      amount: Number(raw.amount) || 0,
    } as TransactionRow;

    const rowReceiver = normalizePartyName(row.receiver_name);
    const rowSender = normalizePartyName(row.sender_name);

    const receiverMatches =
      Boolean(parsedReceiver && rowReceiver) &&
      (parsedReceiver === rowReceiver ||
        parsedReceiver.includes(rowReceiver) ||
        rowReceiver.includes(parsedReceiver));

    const senderMatches =
      Boolean(parsedSender && rowSender) &&
      (parsedSender === rowSender ||
        parsedSender.includes(rowSender) ||
        rowSender.includes(parsedSender));

    if (receiverMatches || senderMatches || (!parsedReceiver && !parsedSender)) {
      return row;
    }
  }

  return null;
}

async function insertTransactionRow(params: {
  parsed: ParsedSlip;
  classification: ClassificationResult;
  uploaded: { path: string; publicUrl: string };
  caption?: string;
  source: "web" | "line";
}): Promise<TransactionRow> {
  const { parsed, classification, uploaded, caption, source } = params;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("transactions")
    .insert({
      tx_date: parsed.date,
      tx_time: parsed.time,
      amount: parsed.amount ?? 0,
      transaction_type: classification.transactionType,
      category: parsed.suggested_category,
      sender_name: parsed.sender_name,
      sender_bank: parsed.sender_bank,
      receiver_name: parsed.receiver_name,
      receiver_account: parsed.receiver_account,
      receiver_bank: parsed.receiver_bank,
      memo: parsed.memo,
      caption: caption ?? null,
      confidence_note: parsed.confidence_note,
      matched_by: classification.matchedBy,
      slip_image_path: uploaded.path,
      slip_image_url: uploaded.publicUrl,
      source,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`บันทึกข้อมูลลงฐานข้อมูลไม่สำเร็จ: ${error.message}`);
  }

  return {
    ...data,
    amount: Number(data.amount) || 0,
  } as TransactionRow;
}

export async function processAndSaveSlip(params: {
  buffer: Buffer;
  mimeType: string;
  caption?: string;
  source: "web" | "line";
}): Promise<{
  transaction: TransactionRow;
  parsed: ParsedSlip;
  classification: ClassificationResult;
}> {
  const mimeType = normalizeSlipMimeType(params.mimeType);
  const profile = await getAccountProfile();

  const [parsed, uploaded] = await Promise.all([
    parseSlipWithGemini({
      imageBase64: params.buffer.toString("base64"),
      mimeType,
      caption: params.caption,
      knownNames: profile.names,
    }),
    uploadSlipImage({ buffer: params.buffer, mimeType }),
  ]);

  if (!isValidParsedSlip(parsed)) {
    await deleteSlipImage(uploaded.path);
    throw new Error(
      parsed.confidence_note ||
        "รูปนี้ไม่น่าจะใช่สลิปโอนเงินนะครับ กรุณาตรวจสอบรูปอีกครั้ง",
    );
  }

  const duplicate = await findDuplicateTransaction(parsed);
  if (duplicate) {
    await deleteSlipImage(uploaded.path);
    throw new Error(
      `สลิปนี้เคยบันทึกเข้าระบบไปแล้ว (${duplicate.tx_date ?? "-"} ${duplicate.tx_time ?? ""} · ฿${duplicate.amount.toFixed(2)})`,
    );
  }

  const classification = classifySlip(parsed, profile);
  const transaction = await insertTransactionRow({
    parsed,
    classification,
    uploaded,
    caption: params.caption,
    source: params.source,
  });

  return { transaction, parsed, classification };
}

export async function processLineSlip(params: {
  buffer: Buffer;
  mimeType: string;
}): Promise<
  | {
      saved: true;
      transaction: TransactionRow;
      parsed: ParsedSlip;
      classification: ClassificationResult;
    }
  | {
      saved: false;
      parsed: ParsedSlip;
      duplicate?: TransactionRow;
    }
> {
  const mimeType = normalizeSlipMimeType(params.mimeType);
  const profile = await getAccountProfile();

  const parsed = await parseSlipWithGemini({
    imageBase64: params.buffer.toString("base64"),
    mimeType,
    knownNames: profile.names,
  });

  if (!isValidParsedSlip(parsed)) {
    return { saved: false, parsed };
  }

  const duplicate = await findDuplicateTransaction(parsed);
  if (duplicate) {
    return { saved: false, parsed, duplicate };
  }

  const uploaded = await uploadSlipImage({ buffer: params.buffer, mimeType });
  const classification = classifySlip(parsed, profile);
  const transaction = await insertTransactionRow({
    parsed,
    classification,
    uploaded,
    source: "line",
  });

  return { saved: true, transaction, parsed, classification };
}

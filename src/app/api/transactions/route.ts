import { NextResponse } from "next/server";
import { classifySlip } from "@/lib/account-matcher";
import { parseSlipWithGemini } from "@/lib/slip-parser";
import {
  getAccountProfile,
  getSupabaseAdmin,
  uploadSlipImage,
} from "@/lib/supabase-admin";
import type { DashboardSummary, TransactionRow } from "@/lib/types";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function computeSummary(rows: TransactionRow[]): DashboardSummary {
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

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .order("tx_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    const transactions = (data ?? []).map((row) => ({
      ...row,
      amount: Number(row.amount) || 0,
    })) as TransactionRow[];

    return NextResponse.json({
      transactions,
      summary: computeSummary(transactions),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ไม่สามารถดึงรายการได้";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: "กรุณาอัปโหลดไฟล์รูปสลิป" },
        { status: 400 },
      );
    }

    if (!ALLOWED_MIME_TYPES.has(fileEntry.type)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์รูปภาพ PNG, JPG, หรือ WEBP เท่านั้น" },
        { status: 400 },
      );
    }

    if (fileEntry.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "ขนาดไฟล์รูปต้องไม่เกิน 10 MB" },
        { status: 400 },
      );
    }

    const captionEntry = formData.get("caption");
    const caption =
      typeof captionEntry === "string" && captionEntry.trim()
        ? captionEntry.trim()
        : undefined;

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mimeType =
      fileEntry.type === "image/jpg" ? "image/jpeg" : fileEntry.type;

    const profile = await getAccountProfile();

    const [parsed, uploaded] = await Promise.all([
      parseSlipWithGemini({
        imageBase64: buffer.toString("base64"),
        mimeType,
        caption,
        knownNames: profile.names,
      }),
      uploadSlipImage({ buffer, mimeType }),
    ]);

    const classification = classifySlip(parsed, profile);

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
        source: "web",
      })
      .select()
      .single();

    if (error) {
      throw new Error(`บันทึกข้อมูลลงฐานข้อมูลไม่สำเร็จ: ${error.message}`);
    }

    const transaction = {
      ...data,
      amount: Number(data.amount) || 0,
    } as TransactionRow;

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการบันทึกสลิป";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

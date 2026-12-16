import { NextResponse } from "next/server";
import { requireDashboardAuth } from "@/lib/auth";
import {
  ALLOWED_SLIP_MIME_TYPES,
  computeTransactionSummary,
  MAX_SLIP_FILE_SIZE_BYTES,
  processAndSaveSlip,
} from "@/lib/slip-processor";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { TransactionRow } from "@/lib/types";

export async function GET() {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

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
      summary: computeTransactionSummary(transactions),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ไม่สามารถดึงรายการได้";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: "กรุณาอัปโหลดไฟล์รูปสลิป" },
        { status: 400 },
      );
    }

    if (!ALLOWED_SLIP_MIME_TYPES.has(fileEntry.type)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์รูปภาพ PNG, JPG, หรือ WEBP เท่านั้น" },
        { status: 400 },
      );
    }

    if (fileEntry.size > MAX_SLIP_FILE_SIZE_BYTES) {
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

    const { transaction } = await processAndSaveSlip({
      buffer,
      mimeType: fileEntry.type,
      caption,
      source: "web",
    });

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการบันทึกสลิป";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

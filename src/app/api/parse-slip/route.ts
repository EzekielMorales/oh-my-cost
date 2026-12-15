import { NextResponse } from "next/server";
import { classifySlip, parseListInput } from "@/lib/account-matcher";
import { parseSlipWithGemini } from "@/lib/slip-parser";
import type { AccountProfile, ParseSlipResponse } from "@/lib/types";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function getFormString(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === "string" ? value : undefined;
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

    const caption = getFormString(formData, "caption");
    const namesFromForm = parseListInput(getFormString(formData, "names"));
    const suffixesFromForm = parseListInput(getFormString(formData, "suffixes"));

    const profile: AccountProfile = {
      names:
        namesFromForm.length > 0
          ? namesFromForm
          : parseListInput(process.env.MY_ACCOUNT_NAMES),
      accountSuffixes:
        suffixesFromForm.length > 0
          ? suffixesFromForm
          : parseListInput(process.env.MY_ACCOUNT_SUFFIXES),
    };

    const arrayBuffer = await fileEntry.arrayBuffer();
    const imageBase64 = Buffer.from(arrayBuffer).toString("base64");
    const mimeType = fileEntry.type === "image/jpg" ? "image/jpeg" : fileEntry.type;

    const parsed = await parseSlipWithGemini({
      imageBase64,
      mimeType,
      caption,
    });

    const classification = classifySlip(parsed, profile);
    const payload: ParseSlipResponse = { parsed, classification };

    return NextResponse.json(payload);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการอ่านสลิป";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

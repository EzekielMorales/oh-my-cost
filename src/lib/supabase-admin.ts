import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { parseListInput } from "./account-matcher";
import type { AccountProfile, MyAccountRow } from "./types";

const SLIPS_BUCKET = process.env.SUPABASE_SLIPS_BUCKET || "slips";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "ยังไม่ได้ตั้งค่า SUPABASE_URL หรือ SUPABASE_SERVICE_ROLE_KEY ใน .env.local",
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Loads the user's account names & suffixes from Supabase `my_accounts`,
 * falling back to `.env.local` if no rows exist yet.
 */
export async function getAccountProfile(): Promise<AccountProfile> {
  const envNames = parseListInput(process.env.MY_ACCOUNT_NAMES);
  const envSuffixes = parseListInput(process.env.MY_ACCOUNT_SUFFIXES);

  if (!isSupabaseConfigured()) {
    return { names: envNames, accountSuffixes: envSuffixes };
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("my_accounts")
    .select("account_name, account_suffix");

  if (error || !data || data.length === 0) {
    return { names: envNames, accountSuffixes: envSuffixes };
  }

  const rows = data as Pick<MyAccountRow, "account_name" | "account_suffix">[];
  const names = rows.map((r) => r.account_name).filter(Boolean);
  const accountSuffixes = rows
    .map((r) => r.account_suffix ?? "")
    .filter(Boolean);

  return {
    names: names.length > 0 ? names : envNames,
    accountSuffixes:
      accountSuffixes.length > 0 ? accountSuffixes : envSuffixes,
  };
}

function extensionFromMimeType(mimeType: string): string {
  switch (mimeType) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "jpg";
  }
}

export async function uploadSlipImage(params: {
  buffer: Buffer;
  mimeType: string;
}): Promise<{ path: string; publicUrl: string }> {
  const supabase = getSupabaseAdmin();
  const now = new Date();
  const folder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const ext = extensionFromMimeType(params.mimeType);
  const path = `${folder}/${randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(SLIPS_BUCKET)
    .upload(path, params.buffer, {
      contentType: params.mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`อัปโหลดรูปสลิปไม่สำเร็จ: ${error.message}`);
  }

  const { data: urlData } = supabase.storage
    .from(SLIPS_BUCKET)
    .getPublicUrl(path);

  return {
    path,
    publicUrl: urlData.publicUrl,
  };
}

export async function deleteSlipImage(path: string | null): Promise<void> {
  if (!path || !isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();
  await supabase.storage.from(SLIPS_BUCKET).remove([path]);
}

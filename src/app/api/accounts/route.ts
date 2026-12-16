import { NextResponse } from "next/server";
import { requireDashboardAuth } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("my_accounts")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ accounts: data ?? [] });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ไม่สามารถดึงข้อมูลบัญชีได้";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  try {
    const body = (await request.json()) as {
      label?: string;
      account_name?: string;
      account_suffix?: string;
    };

    const accountName = body.account_name?.trim();
    if (!accountName) {
      return NextResponse.json(
        { error: "กรุณาระบุชื่อบัญชี" },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("my_accounts")
      .insert({
        label: body.label?.trim() || "บัญชี",
        account_name: accountName,
        account_suffix: body.account_suffix?.trim() || null,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ account: data }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ไม่สามารถเพิ่มบัญชีได้";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ไม่พบ id บัญชี" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("my_accounts").delete().eq("id", id);

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ไม่สามารถลบบัญชีได้";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { requireDashboardAuth } from "@/lib/auth";
import { deleteSlipImage, getSupabaseAdmin } from "@/lib/supabase-admin";
import type { TransactionType } from "@/lib/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      category?: string;
      transaction_type?: TransactionType;
      memo?: string | null;
    };

    const updates: Record<string, unknown> = {};
    if (typeof body.category === "string" && body.category.trim()) {
      updates.category = body.category.trim();
    }
    if (
      body.transaction_type === "deposit_to_me" ||
      body.transaction_type === "friend_expense"
    ) {
      updates.transaction_type = body.transaction_type;
    }
    if (body.memo !== undefined) {
      updates.memo = body.memo;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "ไม่มีข้อมูลที่ต้องการแก้ไข" },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("transactions")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({
      transaction: { ...data, amount: Number(data.amount) || 0 },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ไม่สามารถแก้ไขรายการได้";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const unauthorized = await requireDashboardAuth();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const supabase = getSupabaseAdmin();

    const { data: existing } = await supabase
      .from("transactions")
      .select("slip_image_path")
      .eq("id", id)
      .single();

    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id);

    if (error) {
      throw new Error(error.message);
    }

    await deleteSlipImage(
      (existing as { slip_image_path?: string | null } | null)
        ?.slip_image_path ?? null,
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ไม่สามารถลบรายการได้";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

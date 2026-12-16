"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import {
  SLIP_CATEGORIES,
  type TransactionRow,
  type TransactionType,
} from "@/lib/types";

interface TransactionDetailModalProps {
  transaction: TransactionRow | null;
  formatBaht: (amount: number | null | undefined) => string;
  onClose: () => void;
  onUpdate: (
    id: string,
    updates: {
      category?: string;
      transaction_type?: TransactionType;
      memo?: string | null;
    },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TransactionDetailModal({
  transaction,
  formatBaht,
  onClose,
  onUpdate,
  onDelete,
}: TransactionDetailModalProps) {
  const [memoDraft, setMemoDraft] = useState(transaction?.memo ?? "");
  const [isSavingMemo, setIsSavingMemo] = useState(false);
  const [memoSaved, setMemoSaved] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!transaction) return null;

  const isDeposit = transaction.transaction_type === "deposit_to_me";

  async function handleSaveMemo() {
    if (!transaction) return;
    setIsSavingMemo(true);
    try {
      await onUpdate(transaction.id, { memo: memoDraft.trim() || null });
      setMemoSaved(true);
      setTimeout(() => setMemoSaved(false), 1800);
    } finally {
      setIsSavingMemo(false);
    }
  }

  async function handleDelete() {
    if (!transaction) return;
    setIsDeleting(true);
    try {
      await onDelete(transaction.id);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/45 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-5 shadow-2xl sm:max-w-2xl sm:rounded-3xl sm:p-6"
      >
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isDeposit
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {isDeposit ? "เงินฝากคุณ" : "รายจ่ายเพื่อน"}
              </span>
              {transaction.source === "line" && (
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                  LINE
                </span>
              )}
              <span className="text-xs text-zinc-500">
                {transaction.tx_date ?? "-"}{" "}
                {transaction.tx_time ? `· ${transaction.tx_time}` : ""}
              </span>
            </div>
            <h3
              className={`mt-1.5 text-2xl font-bold tracking-tight ${
                isDeposit ? "text-emerald-600" : "text-amber-600"
              }`}
            >
              {isDeposit ? "+" : "-"}
              {formatBaht(transaction.amount)}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดรายละเอียดสลิป"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Slip Image */}
          <div className="flex items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
            {transaction.slip_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={transaction.slip_image_url}
                alt="รูปสลิป"
                className="max-h-72 rounded-xl object-contain sm:max-h-80"
              />
            ) : (
              <p className="py-12 text-xs text-zinc-400">ไม่มีรูปสลิปแนบ</p>
            )}
          </div>

          {/* Details & Quick Controls */}
          <div className="flex flex-col justify-between space-y-4">
            <dl className="space-y-3 text-sm">
              <div className="rounded-xl bg-zinc-50 p-3">
                <dt className="text-[11px] font-medium text-zinc-500">ผู้โอน</dt>
                <dd className="mt-0.5 font-semibold text-zinc-900">
                  {transaction.sender_name ?? "-"}{" "}
                  {transaction.sender_bank && (
                    <span className="font-normal text-zinc-500">
                      ({transaction.sender_bank})
                    </span>
                  )}
                </dd>
              </div>

              <div className="rounded-xl bg-zinc-50 p-3">
                <dt className="text-[11px] font-medium text-zinc-500">ผู้รับ</dt>
                <dd className="mt-0.5 font-semibold text-zinc-900">
                  {transaction.receiver_name ?? "-"}
                </dd>
                {(transaction.receiver_bank || transaction.receiver_account) && (
                  <dd className="mt-0.5 text-xs text-zinc-500">
                    {[transaction.receiver_bank, transaction.receiver_account]
                      .filter(Boolean)
                      .join(" · ")}
                  </dd>
                )}
              </div>

              {transaction.caption && (
                <div>
                  <dt className="text-[11px] font-medium text-zinc-500">
                    แคปชั่นที่ส่งมา
                  </dt>
                  <dd className="mt-0.5 text-zinc-800">{transaction.caption}</dd>
                </div>
              )}

              {/* Edit Category & Type */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                    หมวดหมู่
                  </label>
                  <select
                    value={transaction.category}
                    onChange={(e) =>
                      void onUpdate(transaction.id, {
                        category: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 focus:border-sky-400 focus:outline-none"
                  >
                    {SLIP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                    ประเภท
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      void onUpdate(transaction.id, {
                        transaction_type: isDeposit
                          ? "friend_expense"
                          : "deposit_to_me",
                      })
                    }
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-sky-500" />
                    สลับประเภท
                  </button>
                </div>
              </div>

              {/* Edit Memo */}
              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                  บันทึกช่วยจำ
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={memoDraft}
                    onChange={(e) => setMemoDraft(e.target.value)}
                    placeholder="เพิ่มโน้ตสั้นๆ..."
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder-zinc-400 focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={isSavingMemo}
                    onClick={() => void handleSaveMemo()}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-zinc-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
                  >
                    {isSavingMemo ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : memoSaved ? (
                      <Check className="h-3.5 w-3.5 text-lime-400" />
                    ) : (
                      "บันทึก"
                    )}
                  </button>
                </div>
              </div>

              {transaction.matched_by && (
                <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  {transaction.matched_by}
                </div>
              )}
            </dl>

            <button
              type="button"
              disabled={isDeleting}
              onClick={() => void handleDelete()}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
            >
              {isDeleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              ลบรายการนี้
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

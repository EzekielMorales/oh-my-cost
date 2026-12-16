"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import type { MyAccountRow } from "@/lib/types";
import { DoodleBankBuildingIcon } from "./DoodleIcons";

interface AccountsModalProps {
  open: boolean;
  accounts: MyAccountRow[];
  onClose: () => void;
  onAddAccount: (payload: {
    label: string;
    account_name: string;
    account_suffix: string;
  }) => Promise<boolean>;
  onDeleteAccount: (id: string) => Promise<void>;
}

export function AccountsModal({
  open,
  accounts,
  onClose,
  onAddAccount,
  onDeleteAccount,
}: AccountsModalProps) {
  const [label, setLabel] = useState("บัญชีหลัก");
  const [accountName, setAccountName] = useState("");
  const [accountSuffix, setAccountSuffix] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!accountName.trim()) return;
    setIsSaving(true);
    try {
      const ok = await onAddAccount({
        label: label.trim() || "บัญชี",
        account_name: accountName.trim(),
        account_suffix: accountSuffix.trim(),
      });
      if (ok) {
        setAccountName("");
        setAccountSuffix("");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-6"
      >
        <div className="mb-1 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
              <DoodleBankBuildingIcon className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                บัญชีธนาคารของคุณ
              </h2>
              <p className="text-xs text-zinc-500">
                ใช้แยกอัตโนมัติว่าเป็น{" "}
                <span className="font-semibold text-emerald-600">
                  เงินฝากคุณ
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างบัญชี"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-lg bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                    {acc.label}
                  </span>
                  {acc.account_suffix && (
                    <span className="rounded-lg bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                      ลงท้าย {acc.account_suffix}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-sm font-semibold text-zinc-900">
                  {acc.account_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onDeleteAccount(acc.id)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                title="ลบบัญชีนี้"
                aria-label={`ลบบัญชี ${acc.account_name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          {accounts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 p-4 text-center text-xs text-zinc-500">
              ยังไม่มีบัญชีในฐานข้อมูล (ระบบจะใช้ค่าสำรองจาก .env.local)
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="mt-5 space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/60 p-4"
        >
          <p className="text-xs font-semibold text-zinc-700">เพิ่มบัญชีใหม่</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="ป้ายกำกับ (เช่น กสิกร, SCB)"
              className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-sky-400 focus:outline-none"
            />
            <input
              type="text"
              value={accountSuffix}
              onChange={(e) => setAccountSuffix(e.target.value)}
              placeholder="เลขท้าย 4 หลัก (ถ้ามี)"
              className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="ชื่อบัญชี (ไทย / อังกฤษ เช่น นาย สมชาย)"
            required
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-sky-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSaving}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            เพิ่มบัญชีนี้
          </button>
        </form>
      </div>
    </div>
  );
}

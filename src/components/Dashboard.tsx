"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Eye,
  ImagePlus,
  Loader2,
  Plus,
  Receipt,
  RefreshCw,
  Settings2,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import {
  SLIP_CATEGORIES,
  type DashboardSummary,
  type MyAccountRow,
  type TransactionRow,
  type TransactionType,
} from "@/lib/types";

type FilterType = "all" | TransactionType;

const EMPTY_SUMMARY: DashboardSummary = {
  totalDeposit: 0,
  totalExpense: 0,
  netBalance: 0,
  depositCount: 0,
  expenseCount: 0,
};

function formatBaht(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "฿0.00";
  }
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
  }).format(amount);
}

export function Dashboard() {
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const [accounts, setAccounts] = useState<MyAccountRow[]>([]);

  const [isLoadingData, setIsLoadingData] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");

  // Upload state
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Account settings state
  const [showAccounts, setShowAccounts] = useState(false);
  const [newLabel, setNewLabel] = useState("บัญชีหลัก");
  const [newName, setNewName] = useState("");
  const [newSuffix, setNewSuffix] = useState("");
  const [isSavingAccount, setIsSavingAccount] = useState(false);

  // Slip preview modal
  const [selectedTx, setSelectedTx] = useState<TransactionRow | null>(null);

  const fetchAll = useCallback(async () => {
    setIsLoadingData(true);
    setDbError(null);
    try {
      const [txRes, accRes] = await Promise.all([
        fetch("/api/transactions"),
        fetch("/api/accounts"),
      ]);

      const txJson = (await txRes.json()) as {
        transactions?: TransactionRow[];
        summary?: DashboardSummary;
        error?: string;
      };
      const accJson = (await accRes.json()) as {
        accounts?: MyAccountRow[];
        error?: string;
      };

      if (!txRes.ok) {
        throw new Error(txJson.error || "ไม่สามารถโหลดรายการได้");
      }
      if (!accRes.ok) {
        throw new Error(accJson.error || "ไม่สามารถโหลดบัญชีได้");
      }

      setTransactions(txJson.transactions ?? []);
      setSummary(txJson.summary ?? EMPTY_SUMMARY);
      setAccounts(accJson.accounts ?? []);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : "เชื่อมต่อฐานข้อมูลไม่สำเร็จ",
      );
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const [txRes, accRes] = await Promise.all([
          fetch("/api/transactions"),
          fetch("/api/accounts"),
        ]);

        const txJson = (await txRes.json()) as {
          transactions?: TransactionRow[];
          summary?: DashboardSummary;
          error?: string;
        };
        const accJson = (await accRes.json()) as {
          accounts?: MyAccountRow[];
          error?: string;
        };

        if (!txRes.ok) {
          throw new Error(txJson.error || "ไม่สามารถโหลดรายการได้");
        }
        if (!accRes.ok) {
          throw new Error(accJson.error || "ไม่สามารถโหลดบัญชีได้");
        }

        if (active) {
          setTransactions(txJson.transactions ?? []);
          setSummary(txJson.summary ?? EMPTY_SUMMARY);
          setAccounts(accJson.accounts ?? []);
          setDbError(null);
        }
      } catch (err) {
        if (active) {
          setDbError(
            err instanceof Error ? err.message : "เชื่อมต่อฐานข้อมูลไม่สำเร็จ",
          );
        }
      } finally {
        if (active) {
          setIsLoadingData(false);
        }
      }
    }

    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleSelectFile(nextFile: File | null) {
    setUploadError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    if (!nextFile) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    setFile(nextFile);
    setPreviewUrl(URL.createObjectURL(nextFile));
  }

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    handleSelectFile(e.target.files?.[0] ?? null);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    if (dropped) handleSelectFile(dropped);
  }

  function onPaste(e: ClipboardEvent<HTMLDivElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const pastedFile = item.getAsFile();
        if (pastedFile) {
          handleSelectFile(pastedFile);
          break;
        }
      }
    }
  }

  async function handleUploadAndSave() {
    if (!file) {
      setUploadError("กรุณาเลือกรูปสลิปก่อนครับ");
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (caption.trim()) formData.append("caption", caption.trim());

      const res = await fetch("/api/transactions", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        transaction?: TransactionRow;
        error?: string;
      };

      if (!res.ok || !data.transaction) {
        throw new Error(data.error || "ไม่สามารถบันทึกสลิปได้");
      }

      handleSelectFile(null);
      setCaption("");
      setSelectedTx(data.transaction);
      await fetchAll();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการอัปโหลด",
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleUpdateTransaction(
    id: string,
    updates: { category?: string; transaction_type?: TransactionType },
  ) {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) return;
      await fetchAll();
    } catch {
      // Ignore transient UI update errors
    }
  }

  async function handleDeleteTransaction(id: string) {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      if (selectedTx?.id === id) setSelectedTx(null);
      await fetchAll();
    } catch {
      // Ignore transient delete errors
    }
  }

  async function handleAddAccount(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;

    setIsSavingAccount(true);
    try {
      const res = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: newLabel.trim() || "บัญชี",
          account_name: newName.trim(),
          account_suffix: newSuffix.trim(),
        }),
      });
      if (res.ok) {
        setNewName("");
        setNewSuffix("");
        await fetchAll();
      }
    } finally {
      setIsSavingAccount(false);
    }
  }

  async function handleDeleteAccount(id: string) {
    const res = await fetch(`/api/accounts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchAll();
    }
  }

  const filteredTransactions =
    filter === "all"
      ? transactions
      : transactions.filter((tx) => tx.transaction_type === filter);

  return (
    <div
      onPaste={onPaste}
      className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-emerald-500/30"
    >
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Oh My Cost — Dashboard
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              บัญชีรับ-จ่ายจากสลิป
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              อัปโหลดสลิปเพื่ออ่านด้วย Gemini, เก็บรูปลง Storage และสรุปยอด{" "}
              <span className="text-emerald-400">เงินฝากคุณ</span> vs{" "}
              <span className="text-amber-400">รายจ่ายเพื่อน</span>
            </p>
          </div>

          <div className="flex items-center gap-2 self-start">
            <button
              type="button"
              onClick={() => void fetchAll()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoadingData ? "animate-spin" : ""}`}
              />
              รีเฟรช
            </button>
            <button
              type="button"
              onClick={() => setShowAccounts((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
            >
              <Settings2 className="h-4 w-4 text-zinc-400" />
              บัญชีของคุณ ({accounts.length})
            </button>
          </div>
        </header>

        {/* DB Setup Notice */}
        {dbError && (
          <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            <p className="font-semibold">
              ยังเชื่อมต่อตารางใน Supabase ไม่สำเร็จ: {dbError}
            </p>
            <p className="mt-1 text-xs text-amber-200/80">
              ถ้านี่เป็นครั้งแรก กรุณาเปิด Supabase Dashboard →{" "}
              <strong>SQL Editor</strong> แล้วนำโค้ดจากไฟล์{" "}
              <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-amber-300">
                supabase/schema.sql
              </code>{" "}
              ไปวางแล้วกด Run 1 ครั้ง จากนั้นกดปุ่ม &quot;รีเฟรช&quot; ด้านบนครับ
            </p>
          </div>
        )}

        {/* Account Settings Drawer */}
        {showAccounts && (
          <section className="mb-6 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Building2 className="h-4 w-4 text-emerald-400" />
                  บัญชีธนาคารของคุณ (my_accounts)
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  ถ้าสลิปโอนเข้าชื่อหรือเลขท้ายบัญชีในรายการนี้ ระบบจะจัดเป็น{" "}
                  <span className="text-emerald-400">เงินฝากคุณ</span>{" "}
                  อัตโนมัติ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAccounts(false)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <span className="mr-2 rounded-md bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                      {acc.label}
                    </span>
                    <span className="font-medium text-white">
                      {acc.account_name}
                    </span>
                    {acc.account_suffix && (
                      <span className="ml-2 text-xs text-emerald-400">
                        (เลขท้าย {acc.account_suffix})
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAccount(acc.id)}
                    className="text-zinc-500 hover:text-rose-400"
                    title="ลบบัญชีนี้"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {accounts.length === 0 && (
                <p className="text-xs text-zinc-500">
                  ยังไม่มีบัญชีในฐานข้อมูล (ระบบจะใช้ค่าสำรองจาก .env.local)
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => void handleAddAccount(e)}
              className="mt-4 grid gap-2.5 sm:grid-cols-4"
            >
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="ป้ายกำกับ (เช่น กสิกร)"
                className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="ชื่อบัญชี (ไทย / อังกฤษ)"
                required
                className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none sm:col-span-2"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSuffix}
                  onChange={(e) => setNewSuffix(e.target.value)}
                  placeholder="เลขท้าย 4 หลัก"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSavingAccount}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  เพิ่ม
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Summary Cards */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-emerald-300">
              <span>เงินฝากคุณทั้งหมด</span>
              <ArrowDownLeft className="h-4 w-4" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white">
              {formatBaht(summary.totalDeposit)}
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              {summary.depositCount} รายการ
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-amber-300">
              <span>รายจ่ายเพื่อนทั้งหมด</span>
              <ArrowUpRight className="h-4 w-4" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white">
              {formatBaht(summary.totalExpense)}
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              {summary.expenseCount} รายการ
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-300">
              <span>ยอดคงเหลือสุทธิ (ฝาก - จ่าย)</span>
              <Wallet className="h-4 w-4 text-zinc-400" />
            </div>
            <div
              className={`mt-2 text-2xl font-bold ${
                summary.netBalance >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {formatBaht(summary.netBalance)}
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              รวมทั้งหมด {transactions.length} รายการ
            </p>
          </div>
        </section>

        {/* Main Content: Upload (Left) + Transactions Table (Right) */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Upload Panel */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 lg:col-span-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                ส่งสลิปเข้าระบบ
              </h2>
              {file && (
                <button
                  type="button"
                  onClick={() => handleSelectFile(null)}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  ล้างรูป
                </button>
              )}
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 transition ${
                isDragging
                  ? "border-emerald-400 bg-emerald-500/10"
                  : "border-zinc-700 bg-zinc-950/60 hover:border-zinc-600"
              }`}
            >
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onFileInputChange}
                className="hidden"
              />
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Slip preview"
                  className="max-h-56 rounded-lg object-contain"
                />
              ) : (
                <div className="text-center">
                  <ImagePlus className="mx-auto h-9 w-9 text-zinc-500" />
                  <p className="mt-2.5 text-xs font-medium text-zinc-200">
                    คลิกเลือกไฟล์, ลากวาง, หรือ Ctrl+V
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    PNG, JPG, WEBP (ไม่เกิน 10 MB)
                  </p>
                </div>
              )}
            </label>

            <div className="mt-3">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="แคปชั่นเพิ่มเติม เช่น ค่าข้าว, โอนฝากไว้..."
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={!file || isUploading}
              onClick={() => void handleUploadAndSave()}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังอ่านและบันทึกสลิป...
                </>
              ) : (
                <>
                  <Receipt className="h-4 w-4" />
                  อ่านสลิป &amp; บันทึกลงระบบ
                </>
              )}
            </button>

            {uploadError && (
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {uploadError}
              </div>
            )}
          </section>

          {/* Transactions Table */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-white">
                รายการทั้งหมด
              </h2>

              <div className="flex rounded-xl border border-zinc-800 bg-zinc-950 p-1 text-xs">
                {(
                  [
                    ["all", "ทั้งหมด"],
                    ["deposit_to_me", "เงินฝากคุณ"],
                    ["friend_expense", "รายจ่ายเพื่อน"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`rounded-lg px-3 py-1.5 font-medium transition ${
                      filter === key
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {isLoadingData ? (
              <div className="flex min-h-[260px] items-center justify-center text-sm text-zinc-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                กำลังโหลดรายการ...
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-6 text-center text-zinc-500">
                <Receipt className="h-9 w-9 text-zinc-700" />
                <p className="mt-2.5 text-sm">ยังไม่มีรายการในหมวดนี้</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredTransactions.map((tx) => {
                  const isDeposit = tx.transaction_type === "deposit_to_me";
                  return (
                    <div
                      key={tx.id}
                      className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              isDeposit
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-amber-500/15 text-amber-300"
                            }`}
                          >
                            {isDeposit ? "เงินฝากคุณ" : "รายจ่ายเพื่อน"}
                          </span>
                          {tx.source === "line" && (
                            <span className="inline-flex items-center rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] font-semibold text-green-300">
                              LINE
                            </span>
                          )}
                          <span className="text-xs text-zinc-400">
                            {tx.tx_date ?? "-"}{" "}
                            {tx.tx_time ? `(${tx.tx_time})` : ""}
                          </span>
                          {tx.caption && (
                            <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                              {tx.caption}
                            </span>
                          )}
                        </div>

                        <p className="mt-1.5 truncate text-sm font-medium text-white">
                          {tx.sender_name || "ไม่ทราบผู้โอน"} →{" "}
                          {tx.receiver_name || "ไม่ทราบผู้รับ"}
                        </p>
                        <p className="truncate text-xs text-zinc-500">
                          {[
                            tx.receiver_bank,
                            tx.receiver_account,
                            tx.memo ? `โน้ต: ${tx.memo}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "-"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <span
                          className={`mr-1 text-base font-bold ${
                            isDeposit ? "text-emerald-400" : "text-amber-300"
                          }`}
                        >
                          {formatBaht(tx.amount)}
                        </span>

                        <select
                          value={tx.category}
                          onChange={(e) =>
                            void handleUpdateTransaction(tx.id, {
                              category: e.target.value,
                            })
                          }
                          className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-200 focus:border-emerald-500 focus:outline-none"
                        >
                          {SLIP_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateTransaction(tx.id, {
                              transaction_type: isDeposit
                                ? "friend_expense"
                                : "deposit_to_me",
                            })
                          }
                          title="สลับประเภท เงินฝากคุณ / รายจ่ายเพื่อน"
                          className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800"
                        >
                          สลับประเภท
                        </button>

                        {tx.slip_image_url && (
                          <button
                            type="button"
                            onClick={() => setSelectedTx(tx)}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            สลิป
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => void handleDeleteTransaction(tx.id)}
                          className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:border-rose-500/40 hover:text-rose-400"
                          title="ลบรายการ"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Slip Image Modal */}
      {selectedTx && (
        <div
          onClick={() => setSelectedTx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                รายละเอียดสลิป — {formatBaht(selectedTx.amount)}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                {selectedTx.slip_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedTx.slip_image_url}
                    alt="Slip"
                    className="max-h-80 rounded-lg object-contain"
                  />
                ) : (
                  <p className="text-xs text-zinc-500">ไม่มีรูปสลิป</p>
                )}
              </div>

              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-zinc-500">ประเภท / หมวดหมู่</dt>
                  <dd className="font-medium text-white">
                    {selectedTx.transaction_type === "deposit_to_me"
                      ? "เงินฝากคุณ"
                      : "รายจ่ายเพื่อน"}{" "}
                    · {selectedTx.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">วันที่ / เวลา</dt>
                  <dd className="text-zinc-200">
                    {selectedTx.tx_date ?? "-"}{" "}
                    {selectedTx.tx_time ? `(${selectedTx.tx_time})` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">ผู้โอน</dt>
                  <dd className="text-zinc-200">
                    {selectedTx.sender_name ?? "-"}{" "}
                    {selectedTx.sender_bank ? `(${selectedTx.sender_bank})` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">ผู้รับ</dt>
                  <dd className="text-zinc-200">
                    {selectedTx.receiver_name ?? "-"}
                  </dd>
                  <dd className="text-xs text-zinc-400">
                    {[selectedTx.receiver_bank, selectedTx.receiver_account]
                      .filter(Boolean)
                      .join(" · ") || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">บันทึกช่วยจำ / แคปชั่น</dt>
                  <dd className="text-zinc-200">
                    {selectedTx.memo || selectedTx.caption || "-"}
                  </dd>
                </div>
                {selectedTx.matched_by && (
                  <div className="rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-300">
                    {selectedTx.matched_by}
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

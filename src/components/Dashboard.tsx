"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ClipboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  ChevronRight,
  Download,
  HeartPulse,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Popcorn,
  Receipt,
  RefreshCw,
  Search,
  ShoppingBag,
  Train,
  Utensils,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import {
  SLIP_CATEGORIES,
  type DashboardSummary,
  type MyAccountRow,
  type TransactionRow,
  type TransactionType,
} from "@/lib/types";
import { AccountsModal } from "./AccountsModal";
import { DateFilterBar } from "./DateFilterBar";
import {
  DoodleBankBuildingIcon,
  DoodleClockIcon,
  DoodleDrawerIcon,
  DoodleMoneyStackIcon,
  DoodleReceiptIcon,
} from "./DoodleIcons";
import { MascotIcon } from "./PaypersMascot";
import { SlipUploadPanel } from "./SlipUploadPanel";
import { TransactionDetailModal } from "./TransactionDetailModal";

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

function getTransactionDateParts(tx: TransactionRow): {
  year: string;
  month: string;
  day: string;
} {
  const raw = (tx.tx_date || tx.created_at || "").slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) {
    return { year: "", month: "", day: "" };
  }
  return { year: match[1], month: match[2], day: match[3] };
}

function getTodayParts(): { year: string; month: string; day: string } {
  const now = new Date();
  return {
    year: String(now.getFullYear()),
    month: String(now.getMonth() + 1).padStart(2, "0"),
    day: String(now.getDate()).padStart(2, "0"),
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function getCategoryStyle(category: string) {
  switch (category) {
    case "อาหารและเครื่องดื่ม":
      return { Icon: Utensils, bg: "bg-orange-100 text-orange-600" };
    case "ช้อปปิ้ง":
      return { Icon: ShoppingBag, bg: "bg-pink-100 text-pink-600" };
    case "เดินทาง":
      return { Icon: Train, bg: "bg-sky-100 text-sky-600" };
    case "บิลและสาธารณูปโภค":
      return { Icon: Zap, bg: "bg-yellow-100 text-yellow-700" };
    case "โอนเงิน / ฝากเงิน":
      return { Icon: Wallet, bg: "bg-emerald-100 text-emerald-600" };
    case "บันเทิง":
      return { Icon: Popcorn, bg: "bg-violet-100 text-violet-600" };
    case "สุขภาพ":
      return { Icon: HeartPulse, bg: "bg-rose-100 text-rose-600" };
    default:
      return { Icon: Receipt, bg: "bg-zinc-100 text-zinc-600" };
  }
}

export function Dashboard({ authEnabled = false }: { authEnabled?: boolean }) {
  const router = useRouter();
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const [accounts, setAccounts] = useState<MyAccountRow[]>([]);

  const [isLoadingData, setIsLoadingData] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Filters
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [dayFilter, setDayFilter] = useState<string>("all");
  const [filter, setFilter] = useState<FilterType>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Upload state
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showMobileUpload, setShowMobileUpload] = useState(false);

  // Modals
  const [showAccounts, setShowAccounts] = useState(false);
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

      const nextTransactions = txJson.transactions ?? [];
      setTransactions(nextTransactions);
      setSummary(txJson.summary ?? EMPTY_SUMMARY);
      setAccounts(accJson.accounts ?? []);
      setSelectedTx((prev) =>
        prev ? nextTransactions.find((t) => t.id === prev.id) ?? null : null,
      );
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
      setShowMobileUpload(false);
      await fetchAll();
      setSelectedTx(data.transaction);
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
    updates: {
      category?: string;
      transaction_type?: TransactionType;
      memo?: string | null;
    },
  ) {
    const res = await fetch(`/api/transactions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) return;
    await fetchAll();
  }

  async function handleDeleteTransaction(id: string) {
    const res = await fetch(`/api/transactions/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) return;
    if (selectedTx?.id === id) setSelectedTx(null);
    await fetchAll();
  }

  async function handleAddAccount(payload: {
    label: string;
    account_name: string;
    account_suffix: string;
  }) {
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchAll();
      return true;
    }
    return false;
  }

  async function handleDeleteAccount(id: string) {
    const res = await fetch(`/api/accounts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchAll();
    }
  }

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    for (const tx of transactions) {
      const { year } = getTransactionDateParts(tx);
      if (year) years.add(year);
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const hasDateFilter =
    yearFilter !== "all" || monthFilter !== "all" || dayFilter !== "all";

  function handleSelectToday() {
    const today = getTodayParts();
    setYearFilter(today.year);
    setMonthFilter(today.month);
    setDayFilter(today.day);
  }

  function handleClearDateFilter() {
    setYearFilter("all");
    setMonthFilter("all");
    setDayFilter("all");
  }

  const dateScopedTransactions = useMemo(() => {
    if (!hasDateFilter) return transactions;
    return transactions.filter((tx) => {
      const parts = getTransactionDateParts(tx);
      if (yearFilter !== "all" && parts.year !== yearFilter) return false;
      if (monthFilter !== "all" && parts.month !== monthFilter) return false;
      if (dayFilter !== "all" && parts.day !== dayFilter) return false;
      return true;
    });
  }, [transactions, hasDateFilter, yearFilter, monthFilter, dayFilter]);

  const displaySummary = useMemo<DashboardSummary>(() => {
    if (!hasDateFilter) return summary;
    let totalDeposit = 0;
    let totalExpense = 0;
    let depositCount = 0;
    let expenseCount = 0;
    for (const tx of dateScopedTransactions) {
      const amount = Number(tx.amount) || 0;
      if (tx.transaction_type === "deposit_to_me") {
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
  }, [hasDateFilter, dateScopedTransactions, summary]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dateScopedTransactions.filter((tx) => {
      if (filter !== "all" && tx.transaction_type !== filter) return false;
      if (categoryFilter !== "all" && tx.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        tx.sender_name,
        tx.receiver_name,
        tx.sender_bank,
        tx.receiver_bank,
        tx.receiver_account,
        tx.caption,
        tx.memo,
        tx.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [dateScopedTransactions, filter, categoryFilter, searchQuery]);

  const totalFlow = displaySummary.totalDeposit + displaySummary.totalExpense;
  const depositPercent =
    totalFlow > 0
      ? Math.round((displaySummary.totalDeposit / totalFlow) * 100)
      : 50;

  function handleExportCsv() {
    if (filteredTransactions.length === 0) return;

    const headers = [
      "วันที่",
      "เวลา",
      "ประเภท",
      "หมวดหมู่",
      "จำนวนเงิน (บาท)",
      "ผู้โอน",
      "ธนาคารผู้โอน",
      "ผู้รับ",
      "เลขบัญชีผู้รับ",
      "ธนาคารผู้รับ",
      "แคปชั่น",
      "บันทึกช่วยจำ",
      "ช่องทาง",
      "ลิงก์สลิป",
    ];

    const rows = filteredTransactions.map((tx) => [
      tx.tx_date ?? "",
      tx.tx_time ?? "",
      tx.transaction_type === "deposit_to_me" ? "เงินฝากคุณ" : "รายจ่ายเพื่อน",
      tx.category,
      tx.amount.toFixed(2),
      tx.sender_name ?? "",
      tx.sender_bank ?? "",
      tx.receiver_name ?? "",
      tx.receiver_account ? `="${tx.receiver_account.replace(/"/g, '""')}"` : "",
      tx.receiver_bank ?? "",
      tx.caption ?? "",
      tx.memo ?? "",
      tx.source,
      tx.slip_image_url ?? "",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map((cell) => escapeCsvCell(cell)).join(","))
        .join("\r\n");

    const dateTag = [
      yearFilter !== "all" ? yearFilter : null,
      monthFilter !== "all" ? monthFilter : null,
      dayFilter !== "all" ? dayFilter : null,
    ]
      .filter(Boolean)
      .join("-");

    const fileName = `oh-my-cost-${dateTag || "all"}.csv`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div
      onPaste={onPaste}
      className="relative min-h-screen bg-[#F8FAFC] pb-24 text-zinc-900 lg:pb-12"
    >
      {/* Floating Background Receipts */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/receipt-left.png"
          alt=""
          className="animate-float-slow absolute bottom-8 -left-14 w-44 opacity-35 sm:-left-8 sm:w-60 sm:opacity-65 xl:left-0 xl:w-72 xl:opacity-90"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/receipt-right.png"
          alt=""
          className="animate-float-slow-reverse absolute top-20 -right-12 w-44 opacity-35 sm:-right-6 sm:w-60 sm:opacity-65 xl:right-0 xl:w-72 xl:opacity-90"
        />
      </div>

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <MascotIcon className="h-9 w-9 shrink-0" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-zinc-950">
                  Oh My Cost
                </span>
                <span className="rounded-full bg-lime-300/80 px-2 py-0.5 text-[10px] font-bold text-zinc-900">
                  AI
                </span>
              </div>
              <p className="hidden text-[11px] text-zinc-500 sm:block">
                จัดการสลิปโอนเงิน &amp; แยกรายจ่ายอัตโนมัติ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchAll()}
              aria-label="รีเฟรชข้อมูล"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoadingData ? "animate-spin" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => setShowAccounts(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 sm:px-3.5 sm:text-sm"
            >
              <DoodleBankBuildingIcon className="h-5 w-5" />
              <span>บัญชี</span>
              <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[11px] font-bold text-zinc-700">
                {accounts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("desktop-upload-panel");
                el?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              className="hidden h-9 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-zinc-800 lg:inline-flex"
            >
              <Camera className="h-4 w-4 text-lime-400" />
              สแกนสลิป
            </button>

            {authEnabled && (
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  router.push("/login");
                  router.refresh();
                }}
                title="ออกจากระบบ"
                aria-label="ออกจากระบบ"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-7">
        {/* Hero Tagline + Date Filter (Year / Month / Day) */}
        <section className="mb-5 flex flex-col gap-3 sm:mb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              <span>จัดการรายรับ-รายจ่าย</span>
              <MascotIcon className="inline h-7 w-7 sm:h-8 sm:w-8" />
              <span>ในไม่กี่วินาที</span>
            </h1>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              อัปโหลดสลิปผ่านเว็บหรือส่งเข้าแชท LINE — ระบบอ่านยอดและแยก{" "}
              <span className="font-semibold text-emerald-600">เงินฝากคุณ</span>{" "}
              กับ{" "}
              <span className="font-semibold text-amber-600">รายจ่ายเพื่อน</span>{" "}
              ให้อัตโนมัติ
            </p>
          </div>

          <DateFilterBar
            yearFilter={yearFilter}
            monthFilter={monthFilter}
            dayFilter={dayFilter}
            availableYears={availableYears}
            onYearChange={setYearFilter}
            onMonthChange={setMonthFilter}
            onDayChange={setDayFilter}
            onSelectToday={handleSelectToday}
            onClear={handleClearDateFilter}
          />
        </section>

        {/* DB Setup Notice */}
        {dbError && (
          <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-bold">
              ยังเชื่อมต่อตารางใน Supabase ไม่สำเร็จ: {dbError}
            </p>
            <p className="mt-1 text-xs text-amber-800">
              ถ้านี่เป็นครั้งแรก กรุณาเปิด Supabase Dashboard →{" "}
              <strong>SQL Editor</strong> แล้วนำโค้ดจาก{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-amber-900">
                supabase/schema.sql
              </code>{" "}
              ไป Run 1 ครั้ง จากนั้นกดปุ่มรีเฟรชด้านบนครับ
            </p>
          </div>
        )}

        {/* Summary Bento Grid (Taped Notebook Paper Cards) */}
        <section className="mt-2 mb-7 grid gap-4 pt-2 sm:gap-5 lg:grid-cols-3">
          {/* Net Balance Card (Full width on mobile) */}
          <div className="notebook-paper relative rounded-lg rounded-br-2xl border border-zinc-300/80 p-4 pt-5 pl-7 shadow-[0_2px_4px_rgba(15,23,42,0.04),0_10px_22px_-6px_rgba(15,23,42,0.08)] transition-transform duration-200 hover:rotate-0 sm:p-5 sm:pt-6 sm:pl-8 lg:-rotate-[0.9deg]">
            {/* Torn Scotch Tape */}
            <div
              aria-hidden="true"
              className="scotch-tape pointer-events-none absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2 bg-sky-200/75 backdrop-blur-[1px]"
            />
            {/* Subtle folded corner */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 h-4 w-4 rounded-tl-md border-t border-l border-zinc-300/70 bg-zinc-100/90 shadow-inner"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-600">
                ยอดคงเหลือสุทธิ (ฝาก - จ่าย)
              </span>
              <DoodleReceiptIcon className="h-8 w-8" />
            </div>
            <div
              className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl ${
                displaySummary.netBalance >= 0 ? "text-zinc-950" : "text-rose-600"
              }`}
            >
              {formatBaht(displaySummary.netBalance)}
            </div>
            {/* Ratio Bar */}
            <div className="mt-3">
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-200/70">
                <div
                  className="bg-emerald-400 transition-all duration-500"
                  style={{ width: `${depositPercent}%` }}
                />
                <div
                  className="bg-amber-400 transition-all duration-500"
                  style={{ width: `${100 - depositPercent}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-500">
                <span>รวมทั้งหมด {dateScopedTransactions.length} รายการ</span>
                <span>
                  ฝาก {depositPercent}% · จ่าย {100 - depositPercent}%
                </span>
              </div>
            </div>
          </div>

          {/* Deposit & Expense: 2 columns even on mobile */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:col-span-2">
            <div className="notebook-paper-green relative rounded-lg rounded-br-2xl border border-emerald-300/80 p-4 pt-5 pl-6 shadow-[0_2px_4px_rgba(16,185,129,0.04),0_10px_22px_-6px_rgba(16,185,129,0.09)] transition-transform duration-200 hover:rotate-0 sm:p-5 sm:pt-6 sm:pl-8 lg:rotate-[0.8deg]">
              {/* Torn Scotch Tape */}
              <div
                aria-hidden="true"
                className="scotch-tape pointer-events-none absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 rotate-2 bg-lime-200/80 backdrop-blur-[1px] sm:w-20"
              />
              {/* Subtle folded corner */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 h-4 w-4 rounded-tl-md border-t border-l border-emerald-300/70 bg-emerald-100/80 shadow-inner"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-800">
                  เงินฝากคุณ
                </span>
                <DoodleMoneyStackIcon className="h-8 w-8 sm:h-9 sm:w-9" />
              </div>
              <div className="mt-2 truncate text-lg font-bold tracking-tight text-emerald-700 sm:text-3xl">
                {formatBaht(displaySummary.totalDeposit)}
              </div>
              <p className="mt-1 text-[11px] font-medium text-emerald-700/75 sm:text-xs">
                {displaySummary.depositCount} รายการ
              </p>
            </div>

            <div className="notebook-paper-amber relative rounded-lg rounded-br-2xl border border-amber-300/80 p-4 pt-5 pl-6 shadow-[0_2px_4px_rgba(245,158,11,0.04),0_10px_22px_-6px_rgba(245,158,11,0.09)] transition-transform duration-200 hover:rotate-0 sm:p-5 sm:pt-6 sm:pl-8 lg:-rotate-[0.7deg]">
              {/* Torn Scotch Tape */}
              <div
                aria-hidden="true"
                className="scotch-tape pointer-events-none absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 -rotate-1 bg-amber-200/80 backdrop-blur-[1px] sm:w-20"
              />
              {/* Subtle folded corner */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 h-4 w-4 rounded-tl-md border-t border-l border-amber-300/70 bg-amber-100/80 shadow-inner"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-800">
                  รายจ่ายเพื่อน
                </span>
                <DoodleDrawerIcon className="h-8 w-8 sm:h-9 sm:w-9" />
              </div>
              <div className="mt-2 truncate text-lg font-bold tracking-tight text-amber-700 sm:text-3xl">
                {formatBaht(displaySummary.totalExpense)}
              </div>
              <p className="mt-1 text-[11px] font-medium text-amber-700/75 sm:text-xs">
                {displaySummary.expenseCount} รายการ
              </p>
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Desktop Upload Panel */}
          <aside
            id="desktop-upload-panel"
            className="hidden rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-xs lg:sticky lg:top-20 lg:col-span-4 lg:block"
          >
            <SlipUploadPanel
              file={file}
              previewUrl={previewUrl}
              caption={caption}
              isUploading={isUploading}
              uploadError={uploadError}
              onSelectFile={handleSelectFile}
              onCaptionChange={setCaption}
              onSubmit={() => void handleUploadAndSave()}
            />
          </aside>

          {/* Transactions Feed */}
          <section className="rounded-3xl border border-zinc-200/90 bg-white p-4 shadow-xs sm:p-5 lg:col-span-8">
            {/* Filter Header */}
            <div className="mb-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900">
                    <DoodleClockIcon className="h-6 w-6" />
                    รายการสลิปล่าสุด
                  </h2>
                  <button
                    type="button"
                    disabled={filteredTransactions.length === 0}
                    onClick={handleExportCsv}
                    title="ส่งออกรายการที่กรองอยู่เป็นไฟล์ CSV (เปิดใน Excel ได้)"
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>

                {/* Segmented Pill Tabs */}
                <div className="flex w-full rounded-2xl bg-zinc-100 p-1 sm:w-auto">
                  {(
                    [
                      ["all", "ทั้งหมด", dateScopedTransactions.length],
                      ["deposit_to_me", "เงินฝากคุณ", displaySummary.depositCount],
                      [
                        "friend_expense",
                        "รายจ่ายเพื่อน",
                        displaySummary.expenseCount,
                      ],
                    ] as const
                  ).map(([key, label, count]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilter(key)}
                      className={`flex-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition sm:flex-initial ${
                        filter === key
                          ? "bg-white text-zinc-950 shadow-xs"
                          : "text-zinc-500 hover:text-zinc-800"
                      }`}
                    >
                      {label} ({count})
                    </button>
                  ))}
                </div>
              </div>

              {/* Search & Category Filter */}
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ค้นหาชื่อผู้โอน, ผู้รับ, ธนาคาร, แคปชั่น..."
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2 pr-8 pl-9 text-xs text-zinc-900 placeholder-zinc-400 transition focus:border-sky-400 focus:bg-white focus:outline-none sm:text-sm"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="ล้างคำค้นหา"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="กรองตามหมวดหมู่"
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs font-medium text-zinc-700 focus:border-sky-400 focus:bg-white focus:outline-none sm:w-44 sm:text-sm"
                >
                  <option value="all">ทุกหมวดหมู่</option>
                  {SLIP_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Transaction List */}
            {isLoadingData ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-sm text-zinc-500">
                <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
                <span>กำลังโหลดรายการสลิป...</span>
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 p-6 text-center">
                <MascotIcon className="h-14 w-14 opacity-80" />
                <p className="mt-3 text-sm font-semibold text-zinc-700">
                  ไม่พบรายการสลิปในหมวดนี้
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  ลองส่งสลิปใหม่ หรือเปลี่ยนตัวกรองด้านบนดูนะครับ
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredTransactions.map((tx) => {
                  const isDeposit = tx.transaction_type === "deposit_to_me";
                  const { Icon, bg } = getCategoryStyle(tx.category);
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setSelectedTx(tx)}
                      className="group flex w-full items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 text-left transition hover:border-sky-300 hover:bg-sky-50/20 active:scale-[0.995] sm:gap-3.5 sm:p-3.5"
                    >
                      {/* Category Icon */}
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${bg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      {/* Middle Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isDeposit
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {isDeposit ? "เงินฝากคุณ" : "รายจ่ายเพื่อน"}
                          </span>
                          {tx.source === "line" && (
                            <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-bold text-green-700">
                              LINE
                            </span>
                          )}
                          <span className="text-[11px] text-zinc-400">
                            {tx.tx_date ?? "-"}
                            {tx.tx_time ? ` · ${tx.tx_time}` : ""}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-sm font-semibold text-zinc-900">
                          {tx.sender_name || "ไม่ทราบผู้โอน"} →{" "}
                          {tx.receiver_name || "ไม่ทราบผู้รับ"}
                        </p>

                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                          <span className="truncate">
                            {[tx.receiver_bank, tx.category]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                          {(tx.caption || tx.memo) && (
                            <span className="max-w-[180px] truncate rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-700">
                              {tx.caption || tx.memo}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Amount & Indicator */}
                      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                        <div className="text-right">
                          <div
                            className={`text-sm font-bold sm:text-base ${
                              isDeposit ? "text-emerald-600" : "text-amber-600"
                            }`}
                          >
                            {isDeposit ? "+" : "-"}
                            {formatBaht(tx.amount)}
                          </div>
                          {tx.slip_image_url && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-zinc-400 group-hover:text-sky-600">
                              <ImageIcon className="h-3 w-3" />
                              ดูสลิป
                            </span>
                          )}
                        </div>
                        <ChevronRight className="h-4 w-4 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-500" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Floating Action Button */}
      <div className="fixed right-4 bottom-5 z-40 lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobileUpload(true)}
          className="flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-3.5 text-sm font-bold text-white shadow-xl shadow-zinc-900/25 transition hover:bg-zinc-800 active:scale-95"
        >
          <Camera className="h-4 w-4 text-lime-400" />
          สแกน / เพิ่มสลิป
        </button>
      </div>

      {/* Mobile Upload Bottom Sheet */}
      {showMobileUpload && (
        <div
          onClick={() => setShowMobileUpload(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/45 backdrop-blur-xs lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-5 shadow-2xl"
          >
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-zinc-200" />
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMobileUpload(false)}
                aria-label="ปิดหน้าต่างอัปโหลด"
                className="absolute top-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
              <SlipUploadPanel
                file={file}
                previewUrl={previewUrl}
                caption={caption}
                isUploading={isUploading}
                uploadError={uploadError}
                onSelectFile={handleSelectFile}
                onCaptionChange={setCaption}
                onSubmit={() => void handleUploadAndSave()}
              />
            </div>
          </div>
        </div>
      )}

      {/* Accounts Modal */}
      <AccountsModal
        open={showAccounts}
        accounts={accounts}
        onClose={() => setShowAccounts(false)}
        onAddAccount={handleAddAccount}
        onDeleteAccount={handleDeleteAccount}
      />

      {/* Transaction Detail Modal / Bottom Sheet */}
      <TransactionDetailModal
        key={selectedTx?.id ?? "empty"}
        transaction={selectedTx}
        formatBaht={formatBaht}
        onClose={() => setSelectedTx(null)}
        onUpdate={handleUpdateTransaction}
        onDelete={handleDeleteTransaction}
      />
    </div>
  );
}

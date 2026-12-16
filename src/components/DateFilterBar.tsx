"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Check, ChevronDown, X } from "lucide-react";

const THAI_MONTHS = [
  { value: "01", label: "ม.ค." },
  { value: "02", label: "ก.พ." },
  { value: "03", label: "มี.ค." },
  { value: "04", label: "เม.ย." },
  { value: "05", label: "พ.ค." },
  { value: "06", label: "มิ.ย." },
  { value: "07", label: "ก.ค." },
  { value: "08", label: "ส.ค." },
  { value: "09", label: "ก.ย." },
  { value: "10", label: "ต.ค." },
  { value: "11", label: "พ.ย." },
  { value: "12", label: "ธ.ค." },
] as const;

type OpenMenu = "year" | "month" | "day" | null;

interface DateFilterBarProps {
  yearFilter: string;
  monthFilter: string;
  dayFilter: string;
  availableYears: string[];
  onYearChange: (value: string) => void;
  onMonthChange: (value: string) => void;
  onDayChange: (value: string) => void;
  onSelectToday: () => void;
  onClear: () => void;
}

export function DateFilterBar({
  yearFilter,
  monthFilter,
  dayFilter,
  availableYears,
  onYearChange,
  onMonthChange,
  onDayChange,
  onSelectToday,
  onClear,
}: DateFilterBarProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasDateFilter =
    yearFilter !== "all" || monthFilter !== "all" || dayFilter !== "all";

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const selectedMonthLabel =
    THAI_MONTHS.find((m) => m.value === monthFilter)?.label ?? "ทุกเดือน";

  return (
    <div
      ref={containerRef}
      className="relative flex flex-wrap items-center gap-1.5 self-start rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-xs lg:self-auto"
    >
      <Calendar className="ml-1.5 h-4 w-4 shrink-0 text-sky-500" />

      {/* Year Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === "year" ? null : "year")}
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
            yearFilter !== "all"
              ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
              : "bg-zinc-50 text-zinc-800 hover:bg-zinc-100"
          }`}
        >
          <span>
            {yearFilter === "all" ? "ทุกปี" : `ปี ${Number(yearFilter) + 543}`}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              openMenu === "year" ? "rotate-180" : ""
            }`}
          />
        </button>

        {openMenu === "year" && (
          <div className="absolute top-full left-0 z-40 mt-2 w-36 rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-xl shadow-zinc-900/10">
            <button
              type="button"
              onClick={() => {
                onYearChange("all");
                setOpenMenu(null);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                yearFilter === "all"
                  ? "bg-sky-50 text-sky-700"
                  : "text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <span>ทุกปี</span>
              {yearFilter === "all" && <Check className="h-3.5 w-3.5" />}
            </button>
            {availableYears.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => {
                  onYearChange(y);
                  setOpenMenu(null);
                }}
                className={`mt-0.5 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                  yearFilter === y
                    ? "bg-sky-50 text-sky-700"
                    : "text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                <span>ปี {Number(y) + 543}</span>
                {yearFilter === y && <Check className="h-3.5 w-3.5" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Month Dropdown (3-column rounded grid) */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === "month" ? null : "month")}
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
            monthFilter !== "all"
              ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
              : "bg-zinc-50 text-zinc-800 hover:bg-zinc-100"
          }`}
        >
          <span>{selectedMonthLabel}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              openMenu === "month" ? "rotate-180" : ""
            }`}
          />
        </button>

        {openMenu === "month" && (
          <div className="absolute top-full left-0 z-40 mt-2 w-56 rounded-2xl border border-zinc-200/90 bg-white p-2 shadow-xl shadow-zinc-900/10">
            <button
              type="button"
              onClick={() => {
                onMonthChange("all");
                setOpenMenu(null);
              }}
              className={`mb-1.5 flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                monthFilter === "all"
                  ? "bg-sky-50 text-sky-700"
                  : "text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <span>ทุกเดือน</span>
              {monthFilter === "all" && <Check className="h-3.5 w-3.5" />}
            </button>
            <div className="grid grid-cols-3 gap-1">
              {THAI_MONTHS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    onMonthChange(m.value);
                    setOpenMenu(null);
                  }}
                  className={`rounded-xl py-1.5 text-center text-xs font-semibold transition ${
                    monthFilter === m.value
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-700 hover:bg-sky-50 hover:text-sky-700"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Day Dropdown (7-column mini calendar grid) */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === "day" ? null : "day")}
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
            dayFilter !== "all"
              ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
              : "bg-zinc-50 text-zinc-800 hover:bg-zinc-100"
          }`}
        >
          <span>
            {dayFilter === "all" ? "ทุกวัน" : `วันที่ ${Number(dayFilter)}`}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              openMenu === "day" ? "rotate-180" : ""
            }`}
          />
        </button>

        {openMenu === "day" && (
          <div className="absolute top-full right-0 z-40 mt-2 w-64 rounded-2xl border border-zinc-200/90 bg-white p-2.5 shadow-xl shadow-zinc-900/10 sm:left-0 sm:right-auto">
            <button
              type="button"
              onClick={() => {
                onDayChange("all");
                setOpenMenu(null);
              }}
              className={`mb-2 flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                dayFilter === "all"
                  ? "bg-sky-50 text-sky-700"
                  : "text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <span>ทุกวัน</span>
              {dayFilter === "all" && <Check className="h-3.5 w-3.5" />}
            </button>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 31 }, (_, i) => {
                const d = String(i + 1).padStart(2, "0");
                const isActive = dayFilter === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      onDayChange(d);
                      setOpenMenu(null);
                    }}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-semibold transition ${
                      isActive
                        ? "bg-zinc-900 text-white"
                        : "text-zinc-700 hover:bg-sky-50 hover:text-sky-700"
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Today button */}
      <button
        type="button"
        onClick={() => {
          onSelectToday();
          setOpenMenu(null);
        }}
        className="rounded-xl bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
      >
        วันนี้
      </button>

      {/* Clear button */}
      {hasDateFilter && (
        <button
          type="button"
          onClick={() => {
            onClear();
            setOpenMenu(null);
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-zinc-100 px-2.5 py-1.5 text-xs font-semibold text-zinc-600 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <X className="h-3 w-3" />
          ล้าง
        </button>
      )}
    </div>
  );
}

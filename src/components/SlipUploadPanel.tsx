"use client";

import {
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Loader2, Sparkles, Trash2, UploadCloud } from "lucide-react";
import { DoodleFlyingPapersIcon } from "./DoodleIcons";
import { SketchReceiptIllustration } from "./PaypersMascot";

interface SlipUploadPanelProps {
  file: File | null;
  previewUrl: string | null;
  caption: string;
  isUploading: boolean;
  uploadError: string | null;
  onSelectFile: (file: File | null) => void;
  onCaptionChange: (value: string) => void;
  onSubmit: () => void;
}

export function SlipUploadPanel({
  file,
  previewUrl,
  caption,
  isUploading,
  uploadError,
  onSelectFile,
  onCaptionChange,
  onSubmit,
}: SlipUploadPanelProps) {
  const [isDragging, setIsDragging] = useState(false);

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    onSelectFile(e.target.files?.[0] ?? null);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    if (dropped) onSelectFile(dropped);
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DoodleFlyingPapersIcon className="h-8 w-8 shrink-0" />
          <div>
            <h2 className="text-base font-bold text-zinc-900">ส่งสลิปเข้าระบบ</h2>
            <p className="text-xs text-zinc-500">
              AI อ่านยอดและแยกประเภทให้อัตโนมัติ
            </p>
          </div>
        </div>
        {file && (
          <button
            type="button"
            onClick={() => onSelectFile(null)}
            className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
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
        className={`bg-dot-grid relative flex min-h-[210px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-4 transition ${
          isDragging
            ? "border-sky-400 bg-sky-50/70"
            : previewUrl
              ? "border-zinc-200 bg-zinc-50"
              : "border-zinc-300 bg-zinc-50/60 hover:border-sky-400 hover:bg-sky-50/30"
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
            alt="ตัวอย่างสลิป"
            className="max-h-56 rounded-xl object-contain shadow-sm"
          />
        ) : (
          <div className="flex flex-col items-center text-center">
            <SketchReceiptIllustration className="h-24 w-24" />
            <p className="mt-1 text-sm font-semibold text-zinc-800">
              แตะเพื่อเลือกรูปสลิป
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              ลากวาง หรือ Ctrl+V วางรูปได้ทันที
            </p>
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-zinc-600 shadow-xs ring-1 ring-zinc-200">
              <UploadCloud className="h-3.5 w-3.5 text-sky-500" />
              PNG, JPG, WEBP (ไม่เกิน 10 MB)
            </span>
          </div>
        )}
      </label>

      <div className="mt-3">
        <input
          type="text"
          value={caption}
          onChange={(e) => onCaptionChange(e.target.value)}
          placeholder="แคปชั่นเพิ่มเติม เช่น ค่าข้าว, โอนฝากไว้..."
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 transition focus:border-sky-400 focus:bg-white focus:outline-none"
        />
      </div>

      <button
        type="button"
        disabled={!file || isUploading}
        onClick={onSubmit}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400"
      >
        {isUploading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            กำลังอ่านและบันทึกสลิป...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-lime-400" />
            อ่านสลิป &amp; บันทึกลงระบบ
          </>
        )}
      </button>

      {uploadError && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {uploadError}
        </div>
      )}
    </div>
  );
}

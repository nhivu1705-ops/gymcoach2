"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { FACTORS, type FoodAnalysis, scaleMacro, adjustToKcal, type Macro } from "@/lib/nutrition/food";
import type { FoodLogEntry } from "@/lib/nutrition/food-log";
import { compressImage, type Compressed } from "./compress";

interface Props {
  /** Ngày hôm nay (YYYY-MM-DD), truyền từ trang để không đọc giờ khi prerender. */
  date: string;
  onAdd: (entry: FoodLogEntry) => void;
}

type Phase = "idle" | "working" | "review";

// Chụp hoặc chọn ảnh món ăn → AI ước lượng calo và macros → xác nhận rồi thêm vào nhật ký
export function FoodScanner({ date, onAdd }: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<Compressed | null>(null);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [factor, setFactor] = useState<number>(1);
  const [kcalEdit, setKcalEdit] = useState<number | null>(null);

  const reset = () => {
    setPhase("idle");
    setImage(null);
    setAnalysis(null);
    setFactor(1);
    setKcalEdit(null);
    setError(null);
  };

  const onFile = async (file: File) => {
    setError(null);
    setPhase("working");
    try {
      setStatus("Đang nén ảnh…");
      const compressed = await compressImage(file);
      setImage(compressed);
      setStatus("Đang phân tích món ăn…");
      const res = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: compressed.dataUrl.split(",")[1], mimeType: "image/jpeg" }),
      });
      const data = (await res.json().catch(() => ({}))) as FoodAnalysis & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Không phân tích được ảnh. Thử lại sau.");
        setPhase("idle");
        return;
      }
      setAnalysis(data);
      setPhase("review");
    } catch {
      setError("Không đọc được ảnh hoặc mất kết nối. Thử lại.");
      setPhase("idle");
    }
  };

  // Tổng sau khi nhân khẩu phần và chỉnh calo thủ công (giữ tỉ lệ macros)
  const finalTotal: Macro | null = analysis
    ? (() => {
        const scaled = scaleMacro(analysis.total, factor);
        return kcalEdit !== null && scaled.kcal > 0 ? adjustToKcal(scaled, kcalEdit) : scaled;
      })()
    : null;

  const confirm = () => {
    if (!analysis || !finalTotal || !image) return;
    const id = globalThis.crypto?.randomUUID?.() ?? `m${Date.now()}`;
    onAdd({
      id,
      at: new Date().toISOString(),
      date,
      dishName: analysis.dishName,
      thumb: image.thumb,
      items: analysis.items,
      total: finalTotal,
      factor,
    });
    reset();
  };

  if (phase === "working") {
    return (
      <Card className="flex flex-col items-center gap-4 py-8 text-center">
        <div className="relative h-14 w-14">
          <div className="absolute inset-0 animate-ping rounded-full bg-accent/30" />
          <div className="absolute inset-2 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
        <div className="font-bold">{status}</div>
        <p className="text-sm text-muted">Thường mất vài giây. Đừng đóng trang.</p>
      </Card>
    );
  }

  if (phase === "review" && analysis && finalTotal && image) {
    return (
      <Card className="flex flex-col gap-4">
        <div className="flex gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.thumb} alt="Ảnh món ăn vừa chụp" className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Kết quả AI</div>
            <div className="text-lg font-black leading-tight">{analysis.dishName}</div>
            <div className="mt-1 text-xs text-muted">
              Độ tự tin: {analysis.confidence === "high" ? "cao" : analysis.confidence === "medium" ? "trung bình" : "thấp"}
            </div>
          </div>
        </div>

        {analysis.note && <p className="rounded-xl border border-white/10 px-3 py-2 text-xs text-muted">{analysis.note}</p>}

        <ul className="flex flex-col gap-1 text-sm">
          {analysis.items.map((it) => (
            <li key={`${it.name}-${it.grams}`} className="flex justify-between gap-3 border-b border-white/5 pb-1 last:border-0">
              <span>{it.name} <span className="text-muted">~{it.grams} g</span></span>
              <span className="tabular-nums text-muted">{it.kcal} kcal</span>
            </li>
          ))}
        </ul>

        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Khẩu phần của bạn</div>
          <div className="grid grid-cols-3 gap-2">
            {FACTORS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={factor === f}
                onClick={() => {
                  setFactor(f);
                  setKcalEdit(null);
                }}
                className={`rounded-xl border py-2.5 text-sm font-bold ${factor === f ? "border-accent bg-accent text-accent-ink" : "border-white/10"}`}
              >
                {f}x
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Chỉnh calo nếu AI ước lượng lệch</span>
          <input
            type="number"
            min={0}
            value={kcalEdit ?? finalTotal.kcal}
            onChange={(e) => setKcalEdit(e.target.value === "" ? 0 : Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-zinc-800 px-3 py-2.5 text-text tabular-nums"
          />
        </label>

        <div className="grid grid-cols-4 gap-2 text-center">
          {(
            [
              ["kcal", finalTotal.kcal],
              ["P", finalTotal.protein],
              ["C", finalTotal.carbs],
              ["F", finalTotal.fat],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="rounded-xl border border-white/10 py-2">
              <div className="text-lg font-black tabular-nums">{v}</div>
              <div className="text-[10px] text-muted">{k === "kcal" ? "kcal" : `${k} g`}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={confirm} className="flex-1 rounded-full bg-accent px-4 py-3 text-sm font-black text-accent-ink">
            Thêm vào nhật ký hôm nay
          </button>
          <button type="button" onClick={reset} className="rounded-xl border border-white/10 px-4 py-3 text-sm text-muted">
            Huỷ
          </button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-3">
      <div>
        <div className="font-bold">Chụp ảnh món ăn</div>
        <p className="mt-1 text-sm text-muted">AI ước lượng calo và macros. Bạn có thể chỉnh lại trước khi lưu.</p>
      </div>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-4 py-3.5 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(16,185,129,0.25)]">
        Chụp / Tải ảnh món ăn
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void onFile(file);
          }}
        />
      </label>
      {error && (
        <p role="alert" className="rounded-xl border border-danger/50 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
    </Card>
  );
}

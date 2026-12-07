"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { translateApiMessage } from "@/lib/i18n/api-messages";
import { FACTORS, type FoodAnalysis, scaleMacro, adjustToKcal, type Macro } from "@/lib/nutrition/food";
import { type SourcedItem, reconcileItems, rescaleItem, totalOf } from "@/lib/nutrition/food-match";
import type { FoodLogEntry } from "@/lib/nutrition/food-log";
import { compressImage, type Compressed } from "./compress";

interface Props {
  /** Ngày hôm nay (YYYY-MM-DD), truyền từ trang để không đọc giờ khi prerender. */
  date: string;
  onAdd: (entry: FoodLogEntry) => void;
}

type Phase = "idle" | "working" | "review";

const CONF_KEY: Record<string, MessageKey> = { high: "scan.conf.high", medium: "scan.conf.medium", low: "scan.conf.low" };

/** Kết quả đã đối chiếu với bảng nội bộ; mỗi món biết nguồn số liệu của nó. */
type Scan = Omit<FoodAnalysis, "items"> & { items: SourcedItem[] };

const toScan = (a: FoodAnalysis): Scan => {
  const items = reconcileItems(a.items);
  return { ...a, items, total: totalOf(items) };
};

// Chụp hoặc chọn ảnh món ăn → AI ước lượng calo và macros → xác nhận rồi thêm vào nhật ký
export function FoodScanner({ date, onAdd }: Props) {
  const { t, locale } = useLocale();
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<Compressed | null>(null);
  const [analysis, setAnalysis] = useState<Scan | null>(null);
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
      setStatus(t("scan.compressing"));
      const compressed = await compressImage(file);
      setImage(compressed);
      setStatus(t("scan.analyzing"));
      const res = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: compressed.dataUrl.split(",")[1], mimeType: "image/jpeg", lang: locale }),
      });
      const data = (await res.json().catch(() => ({}))) as FoodAnalysis & { error?: string };
      if (!res.ok) {
        setError(data.error ? translateApiMessage(data.error, t) : t("scan.errorAnalyze"));
        setPhase("idle");
        return;
      }
      setAnalysis(toScan(data));
      setPhase("review");
    } catch {
      setError(t("scan.errorNetwork"));
      setPhase("idle");
    }
  };

  // Tổng sau khi nhân khẩu phần và chỉnh calo thủ công (giữ tỉ lệ macros)
  const finalTotal: Macro | null = analysis
    ? (() => {
        const scaled = scaleMacro(totalOf(analysis.items), factor);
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
        <p className="text-sm text-muted">{t("scan.wait")}</p>
      </Card>
    );
  }

  if (phase === "review" && analysis && finalTotal && image) {
    return (
      <Card className="flex flex-col gap-4">
        <div className="flex gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.thumb} alt={t("scan.photoAlt")} className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("scan.result")}</div>
            <div className="text-lg font-black leading-tight">{analysis.dishName}</div>
            <div className="mt-1 text-xs text-muted">
              {t("scan.confidence", { level: t(CONF_KEY[analysis.confidence] ?? "scan.conf.low") })}
            </div>
          </div>
        </div>

        {analysis.note && <p className="rounded-xl border border-border px-3 py-2 text-xs text-muted">{analysis.note}</p>}

        <ul className="flex flex-col gap-1 text-sm">
          {analysis.items.map((it, idx) => (
            <li key={`${it.name}-${idx}`} className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-1 last:border-0">
              <span className="min-w-0">
                {it.name}
                <span className="ml-1 text-[10px] text-muted">{it.source === "table" ? t("scan.src.table") : t("scan.src.ai")}</span>
              </span>
              <span className="flex items-center gap-2">
                <label className="flex items-center gap-1 text-xs text-muted">
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    aria-label={t("scan.gramsAria", { name: it.name })}
                    value={it.grams}
                    onChange={(e) => {
                      const g = Number(e.target.value);
                      if (!Number.isFinite(g) || g <= 0) return;
                      setAnalysis((a) => (a ? { ...a, items: a.items.map((x, i) => (i === idx ? rescaleItem(x, g) : x)) } : a));
                    }}
                    className="w-20 rounded-lg border border-border bg-surface-2 px-2 py-1 text-right text-text tabular-nums"
                  />
                  g
                </label>
                <span className="w-16 text-right tabular-nums text-muted">{it.kcal} kcal</span>
              </span>
            </li>
          ))}
        </ul>

        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{t("scan.portion")}</div>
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
                className={`rounded-xl border py-2.5 text-sm font-bold ${factor === f ? "border-accent bg-accent text-accent-ink" : "border-border"}`}
              >
                {f}x
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">{t("scan.adjustKcal")}</span>
          <input
            type="number"
            min={0}
            value={kcalEdit ?? finalTotal.kcal}
            onChange={(e) => setKcalEdit(e.target.value === "" ? 0 : Number(e.target.value))}
            className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text tabular-nums"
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
            <div key={k} className="rounded-xl border border-border py-2">
              <div className="text-lg font-black tabular-nums">{v}</div>
              <div className="text-[10px] text-muted">{k === "kcal" ? "kcal" : `${k} g`}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={confirm} className="flex-1 rounded-full bg-accent px-4 py-3 text-sm font-black text-accent-ink">
            {t("scan.addToday")}
          </button>
          <button type="button" onClick={reset} className="rounded-xl border border-border px-4 py-3 text-sm text-muted">
            {t("scan.cancel")}
          </button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-3">
      <div>
        <div className="font-bold">{t("scan.title")}</div>
        <p className="mt-1 text-sm text-muted">{t("scan.intro")}</p>
      </div>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-4 py-3.5 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)]">
        {t("scan.pick")}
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

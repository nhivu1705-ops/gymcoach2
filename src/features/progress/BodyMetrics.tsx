"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { BODY_KEY, isBodyEntry, isBodyList, sortByDate, upsertBody, weightChange, type BodyEntry } from "@/lib/body/body";
import { chartPoints } from "@/lib/progress/format";

const EMPTY: BodyEntry[] = [];
const CHART_W = 320;
const CHART_H = 120;

/** Số đọc từ ô nhập. Chuỗi rỗng là không nhập (cho số đo tuỳ chọn). */
function parseField(raw: string): number | undefined | null {
  if (raw.trim() === "") return undefined;
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export function BodyMetrics({ todayKey }: { todayKey: string }) {
  const [entries, setEntries] = useStoredValue<BodyEntry[]>(BODY_KEY, isBodyList, EMPTY);
  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [error, setError] = useState<string | null>(null);

  const sorted = sortByDate(entries);
  const last = sorted[sorted.length - 1];
  const change = weightChange(sorted);

  const save = () => {
    const w = parseField(weight);
    const waistCm = parseField(waist);
    const hipCm = parseField(hip);
    if (w === null || w === undefined) {
      setError("Nhập cân nặng bằng số, ví dụ 68.5.");
      return;
    }
    const entry: BodyEntry = { date: todayKey, weightKg: w };
    if (waistCm !== null && waistCm !== undefined) entry.waistCm = waistCm;
    if (hipCm !== null && hipCm !== undefined) entry.hipCm = hipCm;
    if (!isBodyEntry(entry)) {
      setError("Giá trị ngoài khoảng hợp lý. Cân nặng 20–300 kg, số đo 20–250 cm.");
      return;
    }
    setError(null);
    setEntries(upsertBody(entries, entry));
    setWeight("");
    setWaist("");
    setHip("");
  };

  const weights = sorted.map((e) => e.weightKg);
  const min = weights.length ? Math.min(...weights) : 0;
  const max = weights.length ? Math.max(...weights) : 0;
  // Đưa về thang 0–100 để dùng chartPoints. Khi mọi lần cân bằng nhau thì vẽ ở giữa.
  const scaled = weights.map((w) => (max === min ? 50 : ((w - min) / (max - min)) * 100));
  const points = chartPoints(scaled, CHART_W, CHART_H);

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Cân nặng & số đo</div>
        <p className="mt-1 text-sm text-muted">Ghi một lần mỗi ngày. Lần ghi cùng ngày sẽ thay thế lần trước.</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Field label="Cân nặng (kg)" value={weight} onChange={setWeight} placeholder={last ? String(last.weightKg) : "68"} />
        <Field label="Vòng eo (cm)" value={waist} onChange={setWaist} placeholder="tuỳ chọn" />
        <Field label="Vòng mông (cm)" value={hip} onChange={setHip} placeholder="tuỳ chọn" />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="button" onClick={save} className="rounded-full bg-accent px-4 py-3 text-sm font-black text-accent-ink">
        Lưu hôm nay
      </button>

      {sorted.length === 0 ? (
        <p className="text-sm text-muted">Chưa có số đo nào. Ghi cân nặng đầu tiên để bắt đầu xem xu hướng.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Stat label="Hiện tại" value={`${last.weightKg} kg`} />
            <Stat
              label="So với lần trước"
              value={change === null ? "—" : `${change > 0 ? "+" : ""}${change} kg`}
            />
            {last.waistCm !== undefined && <Stat label="Vòng eo" value={`${last.waistCm} cm`} />}
            {last.hipCm !== undefined && <Stat label="Vòng mông" value={`${last.hipCm} cm`} />}
          </div>
          {sorted.length >= 2 ? (
            <div>
              <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="w-full" role="img" aria-label={`Xu hướng cân nặng từ ${min} đến ${max} kg`}>
                <polyline
                  points={points.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
                {points.map((p, i) => (
                  <circle key={sorted[i].date} cx={p.x} cy={p.y} r={3} fill="var(--color-accent)" />
                ))}
              </svg>
              <div className="mt-1 flex justify-between text-xs text-muted">
                <span>{sorted[0].date.slice(5)}</span>
                <span>
                  {min}–{max} kg
                </span>
                <span>{last.date.slice(5)}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted">Ghi thêm một ngày nữa để vẽ đường xu hướng.</p>
          )}
        </>
      )}
    </Card>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted">
      {label}
      <input
        inputMode="decimal"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text"
      />
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 px-3 py-2">
      <div className="text-xs text-muted">{label}</div>
      <div className="font-black">{value}</div>
    </div>
  );
}

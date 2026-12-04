"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import type { RegionId, RegionStat } from "@/lib/progress/heatmap";
import { REGIONS } from "@/lib/progress/heatmap";
import { isSorenessList, recoveryAdvice, SORENESS_KEY, SORENESS_LABEL, upsertSoreness, type SorenessEntry, type SorenessLevel } from "@/lib/recovery/soreness";

const EMPTY: SorenessEntry[] = [];
const LEVELS: readonly SorenessLevel[] = [0, 1, 2, 3];

// Ghi nhanh cảm giác cơ hôm nay, và gợi ý nghỉ hay tập nhẹ dựa trên lượng tập tuần này.
export function SorenessCard({ todayKey, heat }: { todayKey: string; heat: readonly RegionStat[] }) {
  const [entries, setEntries] = useStoredValue<SorenessEntry[]>(SORENESS_KEY, isSorenessList, EMPTY);
  const saved = entries.find((e) => e.date === todayKey) ?? null;
  const [level, setLevel] = useState<SorenessLevel>(saved?.level ?? 0);
  const [regions, setRegions] = useState<RegionId[]>(saved?.regions ?? []);
  const [justSaved, setJustSaved] = useState(false);

  const advice = recoveryAdvice(saved, heat);
  const toggle = (r: RegionId) => setRegions((cur) => (cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r]));
  const save = () => {
    setEntries(upsertSoreness(entries, { date: todayKey, level, regions: level === 0 ? [] : regions }));
    setJustSaved(true);
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Cơ bắp hôm nay</div>
        <p className="mt-1 text-sm text-muted">Ghi một lần mỗi ngày để app gợi ý nghỉ hay tập nhẹ.</p>
      </div>

      <div role="radiogroup" aria-label="Mức đau cơ" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={level === l}
            onClick={() => {
              setLevel(l);
              setJustSaved(false);
            }}
            className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
              level === l ? "border-text bg-text text-bg" : "border-white/10 text-muted hover:border-white/25 hover:text-text"
            }`}
          >
            {SORENESS_LABEL[l]}
          </button>
        ))}
      </div>

      {level > 0 && (
        <div role="group" aria-label="Vùng đang đau" className="flex flex-wrap gap-2">
          {REGIONS.map((r) => {
            const on = regions.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(r.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  on ? "border-warn bg-warn/15 text-warn" : "border-white/10 text-muted hover:text-text"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={save} className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink">
          Lưu hôm nay
        </button>
        {justSaved && <span className="text-xs text-ok">Đã lưu</span>}
      </div>

      <p className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm">{advice.message}</p>
    </Card>
  );
}

"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { useStoredValue } from "@/hooks/useStoredValue";
import type { RegionId, RegionStat } from "@/lib/progress/heatmap";
import { REGIONS } from "@/lib/progress/heatmap";
import { REGRESSION_LADDER, RED_FLAGS, RETURN_RULE } from "@/lib/pain/regression";
import { isSorenessList, recoveryAdvice, SORENESS_KEY, SORENESS_LABEL, upsertSoreness, type SorenessEntry, type SorenessLevel } from "@/lib/recovery/soreness";

const EMPTY: SorenessEntry[] = [];
const LEVELS: readonly SorenessLevel[] = [0, 1, 2, 3];

// Ghi nhanh cảm giác cơ hôm nay, và gợi ý nghỉ hay tập nhẹ dựa trên lượng tập tuần này.
export function SorenessCard({ todayKey, heat }: { todayKey: string; heat: readonly RegionStat[] }) {
  const { t } = useLocale();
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
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("sor.title")}</div>
        <p className="mt-1 text-sm text-muted">{t("sor.desc")}</p>
      </div>

      <div role="radiogroup" aria-label={t("sor.levelAria")} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
              level === l ? "border-text bg-text text-bg" : "border-border text-muted hover:border-accent/40 hover:text-text"
            }`}
          >
            {t(SORENESS_LABEL[l])}
          </button>
        ))}
      </div>

      {level > 0 && (
        <div role="group" aria-label={t("sor.regionAria")} className="flex flex-wrap gap-2">
          {REGIONS.map((r) => {
            const on = regions.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(r.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  on ? "border-warn bg-warn/15 text-warn" : "border-border text-muted hover:text-text"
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
          {t("sor.save")}
        </button>
        {justSaved && <span className="text-xs text-ok">{t("sor.saved")}</span>}
      </div>

      <p className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm">{t(advice.messageKey)}</p>

      {level >= 1 && regions.length > 0 && (
        <details className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm">
          <summary className="cursor-pointer font-bold">{t("sor.howto")}</summary>
          <ol className="mt-3 flex flex-col gap-2">
            {REGRESSION_LADDER.map((s) => (
              <li key={s.step}>
                <span className="font-bold">{s.step}. {t(s.title)}:</span> <span className="text-muted">{t(s.text)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-muted">{t(RETURN_RULE)}</p>
          <div className="mt-3 rounded-lg border border-danger/40 bg-danger/10 p-2.5 text-xs text-danger">
            <div className="font-bold">{t("sor.doctor")}</div>
            <ul className="mt-1 list-disc pl-4">
              {RED_FLAGS.map((f) => (
                <li key={f}>{t(f)}</li>
              ))}
            </ul>
          </div>
          <p className="mt-2 text-[11px] text-muted">{t("sor.disclaimer")}</p>
        </details>
      )}
    </Card>
  );
}

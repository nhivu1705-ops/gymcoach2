"use client";

import { Card } from "@/components/ui/Card";
import { exerciseNameFor } from "@/features/i18n/exerciseName";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { bestOneRmByExercise, personalRecords } from "@/lib/progress/records";
import type { SessionRecord } from "@/lib/progress/history";

// Bảng kỷ lục: hiệp chuẩn tốt nhất của từng bài
export function RecordsCard({ sessions }: { sessions: readonly SessionRecord[] }) {
  const { t, locale } = useLocale();
  const records = personalRecords(sessions);
  const oneRms = bestOneRmByExercise(sessions);
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("rec.title")}</div>
        <p className="mt-1 text-sm text-muted">{t("rec.desc")}</p>
      </div>
      {records.length === 0 ? (
        <p className="text-sm text-muted">{t("rec.empty")}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-white/[0.06]">
          {records.map((r) => (
            <li key={r.exercise} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <div className="truncate font-bold">{exerciseNameFor(r.exercise, locale)}</div>
                <div className="text-xs text-muted">{r.date.slice(8)}/{r.date.slice(5, 7)}/{r.date.slice(0, 4)}</div>
              </div>
              <div className="shrink-0 text-2xl font-black text-accent tabular-nums">
                {r.best}
                <span className="ml-1 text-xs font-semibold text-muted">{r.hold ? t("prog.unit.sec") : t("prog.unit.rep")}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      {oneRms.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-white/[0.06] pt-4">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("rec.oneRm.title")}</div>
          <p className="text-sm text-muted">{t("rec.oneRm.desc")}</p>
          <ul className="flex flex-col divide-y divide-white/[0.06]">
            {oneRms.map((r) => (
              <li key={r.exercise} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="truncate font-bold">{exerciseNameFor(r.exercise, locale)}</div>
                  <div className="text-xs text-muted">{t("rec.oneRm.detail", { kg: r.weightKg, reps: r.reps })}</div>
                </div>
                <div className="shrink-0 text-2xl font-black text-accent tabular-nums">
                  {r.oneRm}
                  <span className="ml-1 text-xs font-semibold text-muted">kg</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

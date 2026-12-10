"use client";

import { Card } from "@/components/ui/Card";
import { EXERCISES } from "@/lib/pose/exercises";
import { exerciseNameFor } from "@/features/i18n/exerciseName";
import { type Feeling, type SetRecord, topFaults } from "@/lib/session/workout";
import { type Goal, targetOf } from "@/lib/session/plan";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";

const FEELING_KEY: Record<Feeling, MessageKey> = { light: "pg.feeling.light", moderate: "pg.feeling.moderate", hard: "pg.feeling.hard" };

interface Props {
  goal: Goal;
  records: SetRecord[];
  /** Calo ước tính của buổi, null khi chưa đủ dữ liệu (thiếu cân nặng). */
  kcal?: number | null;
  onRestart: () => void;
}

// Bước 4b: tổng kết buổi tập
export function DoneStep({ goal, records, kcal = null, onRestart }: Props) {
  const { t, locale } = useLocale();
  const validTotal = records.reduce((s, r) => s + r.validReps, 0);
  const attempts = records.reduce((s, r) => s + r.totalAttempts, 0);
  const target = records.reduce((s, r) => s + targetOf(goal, r.exercise), 0);
  const hasHold = records.some((r) => EXERCISES[r.exercise].mode === "hold");
  const top = topFaults(records, 3);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <Card className="flex flex-col gap-2">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("co.done.eyebrow")}</div>
        <div className="text-5xl font-black leading-none">
          {validTotal}
          <span className="text-2xl text-muted"> / {target} {hasHold ? t("co.done.unitMixed") : t("co.done.unitRep")}</span>
        </div>
        <div className="text-sm text-muted">{t("co.done.total", { attempts, n: records.length })}</div>
        {kcal !== null && <div className="text-sm text-muted">{t("co.done.kcal", { kcal })}</div>}
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="font-bold">{t("co.done.perSet")}</div>
        <ul className="flex flex-col divide-y divide-border">
          {records.map((r) => (
            <li key={r.setIndex} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span>
                {t("co.done.setLabel", { name: exerciseNameFor(r.exercise, locale), n: r.setNumber })}
                <span className="block text-xs text-muted">{r.feeling ? t(FEELING_KEY[r.feeling]) : t("co.done.noFeeling")}</span>
              </span>
              <span className="font-bold tabular-nums">
                {r.validReps}/{r.totalAttempts} {EXERCISES[r.exercise].mode === "hold" ? t("prog.unit.sec") : t("prog.unit.rep")}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-2">
        <div className="font-bold">{t("co.done.topFaults")}</div>
        {top.length === 0 ? (
          <p className="text-sm text-muted">{t("co.done.noFault")}</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm">
            {top.map((fault) => (
              <li key={`${fault.exercise}-${fault.id}`}>
                {exerciseNameFor(fault.exercise, locale)}: {fault.label} ({t("prog.faults.count", { n: fault.count })})
              </li>
            ))}
          </ul>
        )}
      </Card>

      <button type="button" onClick={onRestart} className="rounded-2xl border border-border bg-surface px-5 py-4 text-base font-bold">
        {t("co.done.backPlan")}
      </button>
    </div>
  );
}

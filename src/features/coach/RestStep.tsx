"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { EXERCISES } from "@/lib/pose/exercises";
import { type Feeling, type SetRecord, topFaults, faultLabel } from "@/lib/session/workout";
import type { MessageKey } from "@/lib/i18n/i18n";
import type { SetPlan } from "@/lib/session/plan";
import { exerciseNameFor } from "@/features/i18n/exerciseName";
import { parseLoadKg } from "@/lib/session/load";
import { adviceReason, type LoadAdvice } from "@/lib/progress/load-advice";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { speakText } from "./speech";
import { fetchSetTip, speakAi } from "./remoteVoice";
import type { SetTipFacts } from "@/lib/voice/tip";

interface Props {
  record: SetRecord;
  set: SetPlan;
  next: SetPlan | null;
  restLeft: number;
  onFeel: (f: Feeling) => void;
  onLoad: (weightKg: number | null, rir: number | null) => void;
  onAdd: (seconds: number) => void;
  onSkip: () => void;
  /** Gợi ý tạ cho bài tiếp theo, chỉ hiện khi bài đó bắt đầu từ hiệp 1. */
  advice: LoadAdvice | null;
  /** Bật tiếng thì đọc nhận xét của AI sau hiệp */
  voiceOn: boolean;
}

const FEELINGS: Feeling[] = ["light", "moderate", "hard"];
const FEELING_KEY: Record<Feeling, MessageKey> = { light: "pg.feeling.light", moderate: "pg.feeling.moderate", hard: "pg.feeling.hard" };

// Bước 4a: nghỉ giữa hiệp kèm tổng kết hiệp và cảm nhận
export function RestStep({ record, set, next, restLeft, onFeel, onLoad, onAdd, onSkip, advice, voiceOn }: Props) {
  const { t, locale } = useLocale();
  const unit = EXERCISES[set.exercise].mode === "hold" ? t("prog.unit.sec") : t("prog.unit.rep");
  // Ô tạ giữ chữ người dùng gõ; chỉ gửi lên khi rời ô để không cập nhật theo từng phím
  const [weightText, setWeightText] = useState(record.weightKg === null || record.weightKg === undefined ? "" : String(record.weightKg));
  const top = topFaults([record], 1)[0];

  // Nhận xét hiệp bằng AI rồi đọc to khi bật tiếng. Chỉ dùng số liệu đã có lúc nghỉ, không phụ thuộc
  // cảm nhận hay tạ người dùng chọn sau đó, nên effect không chạy lại khi họ bấm nút.
  const topLabel = top?.label ?? null;
  const exerciseLabel = EXERCISES[set.exercise].name;
  const unitLabel: SetTipFacts["unit"] = EXERCISES[set.exercise].mode === "hold" ? "giây" : "rep";
  const validReps = record.validReps;
  const totalAttempts = record.totalAttempts;
  useEffect(() => {
    // Mẹo nghỉ do AI viết bằng tiếng Việt, nên giao diện tiếng Anh không đọc mẹo này
    if (!voiceOn || locale !== "vi") return;
    let cancelled = false;
    void (async () => {
      const text = await fetchSetTip({ exercise: exerciseLabel, unit: unitLabel, validReps, totalAttempts, feeling: null, topFault: topLabel });
      if (!text || cancelled) return;
      const ok = await speakAi(text);
      if (!ok && !cancelled) speakText(text, "vi", { interrupt: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [voiceOn, locale, exerciseLabel, unitLabel, validReps, totalAttempts, topLabel]);
  const mm = Math.floor(restLeft / 60);
  const ss = String(restLeft % 60).padStart(2, "0");
  const isLast = next === null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
          {t("co.rest.doneSet", { n: set.setNumber, total: set.setsTotal, name: exerciseNameFor(set.exercise, locale) })}
        </div>
        <div className="flex items-end gap-3">
          <div className="text-5xl font-black leading-none">
            {record.validReps}
            <span className="text-2xl text-muted"> / {set.targetReps}</span>
          </div>
          <div className="pb-1 text-sm text-muted">{unit}</div>
        </div>
        <div className="text-sm text-muted">
          {t("co.rest.done", { n: record.totalAttempts, unit })}
          {top ? t("co.rest.topFault", { label: top.label, n: top.count }) : t("co.rest.noFault")}
        </div>
        {top && <div className="text-xs text-muted">{t("co.rest.remind")} {faultLabel(record.exercise, top.id)}</div>}
      </Card>

      {!isLast && (
        <Card className="flex flex-col items-center gap-3 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("co.rest.label")}</div>
          <ProgressRing value={restLeft} max={set.restSec} size={148} stroke={11}>
            <span className="text-4xl font-black tabular-nums text-accent" aria-live="off">
              {mm}:{ss}
            </span>
          </ProgressRing>
          <div className="flex w-full gap-2">
            <button type="button" onClick={() => onAdd(15)} className="tap-target flex-1 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm font-semibold">
              +15s
            </button>
            <button type="button" onClick={onSkip} className="tap-target flex-1 rounded-full bg-accent px-3 py-2.5 text-sm font-black text-accent-ink">
              {t("co.skip")}
            </button>
          </div>
          {next && (
            <div className="text-xs text-muted">
              {t("co.rest.next", { name: exerciseNameFor(next.exercise, locale), n: next.setNumber, total: next.setsTotal })}
            </div>
          )}
          {next && advice && next.setNumber === 1 && (
            <div className="w-full rounded-xl bg-surface-2 p-3 text-left text-sm">
              <div className="font-bold">{t("co.rest.loadTip", { name: exerciseNameFor(next.exercise, locale), kg: advice.weightKg })}</div>
              <div className="text-xs text-muted">{adviceReason(advice)}</div>
            </div>
          )}
        </Card>
      )}

      <Card className="flex flex-col gap-3">
        <div className="font-bold">{t("co.rest.howHard")}</div>
        <div className="grid grid-cols-3 gap-2">
          {FEELINGS.map((f) => {
            const active = record.feeling === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => onFeel(f)}
                className={`tap-target rounded-xl border px-2 py-3 text-sm font-bold ${
                  active ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"
                }`}
              >
                {t(FEELING_KEY[f])}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <div>
          <div className="font-bold">{t("co.rest.loadQ")}</div>
          <div className="text-xs text-muted">{t("co.rest.optional")}</div>
        </div>
        <label className="flex items-center gap-3">
          <span className="w-16 text-sm text-muted">{t("co.rest.weightKg")}</span>
          <input
            type="text"
            inputMode="decimal"
            value={weightText}
            placeholder="vd: 60"
            onChange={(e) => setWeightText(e.target.value)}
            onBlur={() => onLoad(parseLoadKg(weightText), record.rir ?? null)}
            className="min-w-0 flex-1 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text outline-none focus:border-accent"
          />
        </label>
        <div className="flex items-center gap-2">
          <span className="w-16 shrink-0 text-sm text-muted">RIR</span>
          <div className="grid flex-1 grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4].map((n) => {
              const active = record.rir === n;
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onLoad(parseLoadKg(weightText), n)}
                  className={`tap-target rounded-xl border px-2 py-2.5 text-sm font-bold ${active ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"}`}
                >
                  {n === 4 ? "4+" : n}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {isLast && (
        <button type="button" onClick={onSkip} className="tap-target rounded-2xl bg-accent px-5 py-4 text-base font-black text-accent-ink">
          {t("co.rest.viewSummary")}
        </button>
      )}
    </div>
  );
}

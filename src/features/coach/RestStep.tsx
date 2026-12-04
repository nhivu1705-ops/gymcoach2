"use client";

import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { EXERCISES } from "@/lib/pose/exercises";
import { FEELING_LABEL, type Feeling, type SetRecord, topFaults, faultLabel } from "@/lib/session/workout";
import { attemptUnit, type SetPlan, validUnit } from "@/lib/session/plan";

interface Props {
  record: SetRecord;
  set: SetPlan;
  next: SetPlan | null;
  restLeft: number;
  onFeel: (f: Feeling) => void;
  onAdd: (seconds: number) => void;
  onSkip: () => void;
}

const FEELINGS: Feeling[] = ["light", "moderate", "hard"];

// Bước 4a: nghỉ giữa hiệp kèm tổng kết hiệp và cảm nhận
export function RestStep({ record, set, next, restLeft, onFeel, onAdd, onSkip }: Props) {
  const top = topFaults([record], 1)[0];
  const mm = Math.floor(restLeft / 60);
  const ss = String(restLeft % 60).padStart(2, "0");
  const isLast = next === null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
          Xong hiệp {set.setNumber}/{set.setsTotal} · {EXERCISES[set.exercise].name}
        </div>
        <div className="flex items-end gap-3">
          <div className="text-5xl font-black leading-none">
            {record.validReps}
            <span className="text-2xl text-muted"> / {set.targetReps}</span>
          </div>
          <div className="pb-1 text-sm text-muted">{validUnit(set.exercise)}</div>
        </div>
        <div className="text-sm text-muted">
          Đã thực hiện {record.totalAttempts} {attemptUnit(set.exercise)}.
          {top ? ` Lỗi hay gặp: ${top.label} (${top.count} lần).` : " Không có lỗi đáng chú ý."}
        </div>
        {top && <div className="text-xs text-muted">Nhắc lại: {faultLabel(record.exercise, top.id)}</div>}
      </Card>

      {!isLast && (
        <Card className="flex flex-col items-center gap-3 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Nghỉ</div>
          <ProgressRing value={restLeft} max={set.restSec} size={148} stroke={11}>
            <span className="text-4xl font-black tabular-nums text-accent" aria-live="off">
              {mm}:{ss}
            </span>
          </ProgressRing>
          <div className="flex w-full gap-2">
            <button type="button" onClick={() => onAdd(15)} className="flex-1 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm font-semibold">
              +15s
            </button>
            <button type="button" onClick={onSkip} className="flex-1 rounded-full bg-accent px-3 py-2.5 text-sm font-black text-accent-ink">
              Bỏ qua
            </button>
          </div>
          {next && (
            <div className="text-xs text-muted">
              Tiếp theo: {EXERCISES[next.exercise].name}, hiệp {next.setNumber}/{next.setsTotal}
            </div>
          )}
        </Card>
      )}

      <Card className="flex flex-col gap-3">
        <div className="font-bold">Hiệp này nặng thế nào?</div>
        <div className="grid grid-cols-3 gap-2">
          {FEELINGS.map((f) => {
            const active = record.feeling === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => onFeel(f)}
                className={`rounded-xl border px-2 py-3 text-sm font-bold ${
                  active ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"
                }`}
              >
                {FEELING_LABEL[f]}
              </button>
            );
          })}
        </div>
      </Card>

      {isLast && (
        <button type="button" onClick={onSkip} className="rounded-2xl bg-accent px-5 py-4 text-base font-black text-accent-ink">
          Xem tổng kết buổi tập
        </button>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { EXERCISES } from "@/lib/pose/exercises";
import { FEELING_LABEL, type Feeling, type SetRecord, topFaults, faultLabel } from "@/lib/session/workout";
import { attemptUnit, type SetPlan, validUnit } from "@/lib/session/plan";
import { parseLoadKg } from "@/lib/session/load";
import { adviceReason, type LoadAdvice } from "@/lib/progress/load-advice";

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
}

const FEELINGS: Feeling[] = ["light", "moderate", "hard"];

// Bước 4a: nghỉ giữa hiệp kèm tổng kết hiệp và cảm nhận
export function RestStep({ record, set, next, restLeft, onFeel, onLoad, onAdd, onSkip, advice }: Props) {
  // Ô tạ giữ chữ người dùng gõ; chỉ gửi lên khi rời ô để không cập nhật theo từng phím
  const [weightText, setWeightText] = useState(record.weightKg === null || record.weightKg === undefined ? "" : String(record.weightKg));
  const top = topFaults([record], 1)[0];
  const mm = Math.floor(restLeft / 60);
  const ss = String(restLeft % 60).padStart(2, "0");
  const isLast = next === null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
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
            <button type="button" onClick={() => onAdd(15)} className="tap-target flex-1 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm font-semibold">
              +15s
            </button>
            <button type="button" onClick={onSkip} className="tap-target flex-1 rounded-full bg-accent px-3 py-2.5 text-sm font-black text-accent-ink">
              Bỏ qua
            </button>
          </div>
          {next && (
            <div className="text-xs text-muted">
              Tiếp theo: {EXERCISES[next.exercise].name}, hiệp {next.setNumber}/{next.setsTotal}
            </div>
          )}
          {next && advice && next.setNumber === 1 && (
            <div className="w-full rounded-xl bg-surface-2 p-3 text-left text-sm">
              <div className="font-bold">Gợi ý tạ cho {EXERCISES[next.exercise].name}: {advice.weightKg} kg</div>
              <div className="text-xs text-muted">{adviceReason(advice)}</div>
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
                className={`tap-target rounded-xl border px-2 py-3 text-sm font-bold ${
                  active ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"
                }`}
              >
                {FEELING_LABEL[f]}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <div>
          <div className="font-bold">Tạ và còn dư bao nhiêu rep?</div>
          <div className="text-xs text-muted">Không bắt buộc. Ghi lại để theo dõi tạ tăng dần qua các buổi.</div>
        </div>
        <label className="flex items-center gap-3">
          <span className="w-16 text-sm text-muted">Tạ (kg)</span>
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
          Xem tổng kết buổi tập
        </button>
      )}
    </div>
  );
}

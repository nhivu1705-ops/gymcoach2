"use client";

import { Card } from "@/components/ui/Card";
import { EXERCISES } from "@/lib/pose/exercises";
import { FEELING_LABEL, type SetRecord, topFaults } from "@/lib/session/workout";
import { type Goal, targetOf } from "@/lib/session/plan";

interface Props {
  goal: Goal;
  records: SetRecord[];
  onRestart: () => void;
}

// Bước 4b: tổng kết buổi tập
export function DoneStep({ goal, records, onRestart }: Props) {
  const validTotal = records.reduce((s, r) => s + r.validReps, 0);
  const attempts = records.reduce((s, r) => s + r.totalAttempts, 0);
  const target = records.reduce((s, r) => s + targetOf(goal, r.exercise), 0);
  const hasHold = records.some((r) => EXERCISES[r.exercise].mode === "hold");
  const top = topFaults(records, 3);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <Card className="flex flex-col gap-2">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Hoàn thành buổi tập</div>
        <div className="text-5xl font-black leading-none">
          {validTotal}
          <span className="text-2xl text-muted"> / {target} {hasHold ? "rep/giây chuẩn" : "rep chuẩn"}</span>
        </div>
        <div className="text-sm text-muted">Tổng {attempts} lần thực hiện trong {records.length} hiệp.</div>
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="font-bold">Chi tiết từng hiệp</div>
        <ul className="flex flex-col divide-y divide-border">
          {records.map((r) => (
            <li key={r.setIndex} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span>
                {EXERCISES[r.exercise].name} · hiệp {r.setNumber}
                <span className="block text-xs text-muted">{r.feeling ? FEELING_LABEL[r.feeling] : "Chưa chọn cảm nhận"}</span>
              </span>
              <span className="font-bold tabular-nums">
                {r.validReps}/{r.totalAttempts} {EXERCISES[r.exercise].mode === "hold" ? "giây" : "rep"}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-2">
        <div className="font-bold">Lỗi hay gặp</div>
        {top.length === 0 ? (
          <p className="text-sm text-muted">Không có lỗi đáng chú ý. Giữ form này nhé.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm">
            {top.map((t) => (
              <li key={`${t.exercise}-${t.id}`}>
                {EXERCISES[t.exercise].name}: {t.label} ({t.count} lần)
              </li>
            ))}
          </ul>
        )}
      </Card>

      <button type="button" onClick={onRestart} className="rounded-2xl border border-border bg-surface px-5 py-4 text-base font-bold">
        Về lộ trình tuần
      </button>
    </div>
  );
}

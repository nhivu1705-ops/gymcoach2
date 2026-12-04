"use client";

import { Card } from "@/components/ui/Card";
import { EXERCISES } from "@/lib/pose/exercises";
import { personalRecords } from "@/lib/progress/records";
import type { SessionRecord } from "@/lib/progress/history";

// Bảng kỷ lục: hiệp chuẩn tốt nhất của từng bài
export function RecordsCard({ sessions }: { sessions: readonly SessionRecord[] }) {
  const records = personalRecords(sessions);
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Kỷ lục cá nhân</div>
        <p className="mt-1 text-sm text-muted">Số rep hoặc giây chuẩn cao nhất trong một hiệp, cho từng bài.</p>
      </div>
      {records.length === 0 ? (
        <p className="text-sm text-muted">Chưa có kỷ lục. Hoàn thành một hiệp có rep chuẩn để bắt đầu.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-white/[0.06]">
          {records.map((r) => (
            <li key={r.exercise} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <div className="truncate font-bold">{EXERCISES[r.exercise].name}</div>
                <div className="text-xs text-muted">{r.date.slice(8)}/{r.date.slice(5, 7)}/{r.date.slice(0, 4)}</div>
              </div>
              <div className="shrink-0 text-2xl font-black text-accent tabular-nums">
                {r.best}
                <span className="ml-1 text-xs font-semibold text-muted">{r.hold ? "giây" : "rep"}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

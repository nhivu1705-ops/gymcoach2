"use client";

import { Card } from "@/components/ui/Card";
import { earnedBadges, evaluateChallenges } from "@/lib/progress/challenges";
import type { SessionRecord } from "@/lib/progress/history";

export function ChallengesPanel({ sessions, now }: { sessions: readonly SessionRecord[]; now: Date }) {
  const statuses = evaluateChallenges(sessions, now);
  const badges = earnedBadges(statuses);
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Thử thách & huy hiệu</div>
          <p className="mt-1 text-sm text-muted">Mục tiêu ngắn hạn để có lý do quay lại mỗi ngày.</p>
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-muted">
          {badges.length}/{statuses.length} hoàn thành
        </span>
      </div>

      {badges.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {badges.map((b) => (
            <span key={b.id} className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
              {b.title}
            </span>
          ))}
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {statuses.map((s) => (
          <li key={s.id} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-bold">{s.title}</span>
              <span className="shrink-0 text-xs text-muted">
                {Math.min(s.progress, s.target)}/{s.target} {s.unit}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={s.target} aria-valuenow={Math.min(s.progress, s.target)} aria-label={s.title}>
              <div className={`h-full rounded-full ${s.done ? "bg-accent" : "bg-accent/60"}`} style={{ width: `${s.pct}%` }} />
            </div>
            <p className="text-xs text-muted">{s.description}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

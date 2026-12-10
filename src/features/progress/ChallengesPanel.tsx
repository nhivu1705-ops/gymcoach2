"use client";

import { Card } from "@/components/ui/Card";
import { earnedBadges, evaluateChallenges } from "@/lib/progress/challenges";
import type { SessionRecord } from "@/lib/progress/history";
import { useLocale } from "@/features/i18n/LocaleProvider";

export function ChallengesPanel({ sessions, now }: { sessions: readonly SessionRecord[]; now: Date }) {
  const { t } = useLocale();
  const statuses = evaluateChallenges(sessions, now);
  const badges = earnedBadges(statuses);
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("cha.title")}</div>
          <p className="mt-1 text-sm text-muted">{t("cha.desc")}</p>
        </div>
        <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted">
          {t("cha.done", { n: badges.length, m: statuses.length })}
        </span>
      </div>

      {badges.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {badges.map((b) => (
            <div key={b.id} className="flex w-20 flex-col items-center gap-1.5 text-center">
              <Hexagon />
              <span className="text-[11px] font-bold leading-tight text-text">{t(b.titleKey, b.params)}</span>
            </div>
          ))}
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {statuses.map((s) => (
          <li key={s.id} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-bold">{t(s.titleKey, s.params)}</span>
              <span className="shrink-0 text-xs text-muted">
                {Math.min(s.progress, s.target)}/{s.target} {t(s.unitKey)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={s.target} aria-valuenow={Math.min(s.progress, s.target)} aria-label={t(s.titleKey, s.params)}>
              <div className={`h-full rounded-full ${s.done ? "bg-accent" : "bg-accent/60"}`} style={{ width: `${s.pct}%` }} />
            </div>
            <p className="text-xs text-muted">{t(s.descKey, s.params)}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// Huy hiệu lục giác lime, theo kit: viền phát sáng và biểu tượng đơn giản ở giữa
function Hexagon() {
  return (
    <svg viewBox="0 0 64 72" className="h-16 w-14 drop-shadow-[0_0_10px_rgba(198,255,0,0.45)]" aria-hidden>
      <polygon points="32,2 62,18 62,54 32,70 2,54 2,18" fill="url(#hexGrad)" />
      <polygon points="32,8 56,21 56,51 32,64 8,51 8,21" fill="#1e1e1e" />
      <path d="M24 36l5 5 11-11" fill="none" stroke="#c6ff00" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="hexGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c6ff00" />
          <stop offset="1" stopColor="#7ed321" />
        </linearGradient>
      </defs>
    </svg>
  );
}

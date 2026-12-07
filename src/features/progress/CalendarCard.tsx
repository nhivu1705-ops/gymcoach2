"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { monthGrid } from "@/lib/progress/calendar";
import { trainedDays, type SessionRecord } from "@/lib/progress/history";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";

const WEEKDAYS: MessageKey[] = ["cal.wd.0", "cal.wd.1", "cal.wd.2", "cal.wd.3", "cal.wd.4", "cal.wd.5", "cal.wd.6"];

// Lịch tháng: ngày đã tập được tô lime. Lùi/tiến theo tháng.
export function CalendarCard({ sessions, todayKey }: { sessions: readonly SessionRecord[]; todayKey: string }) {
  const { t } = useLocale();
  const [y, m] = todayKey.split("-").map(Number);
  const [view, setView] = useState({ year: y, month: m });
  const trained = useMemo(() => trainedDays(sessions), [sessions]);
  const weeks = monthGrid(view.year, view.month, trained, todayKey);
  const shift = (delta: number) => {
    const d = new Date(view.year, view.month - 1 + delta, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() + 1 });
  };
  const count = weeks.flat().filter((c) => c.trained).length;
  const label = t("cal.month", { m: view.month, y: view.year });

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => shift(-1)} aria-label={t("cal.prev")} className="rounded-full border border-white/10 px-3 py-1.5 text-sm font-bold text-muted hover:text-text">‹</button>
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("cal.title")}</div>
          <div className="font-black">{t("cal.summary", { label, n: count })}</div>
        </div>
        <button type="button" onClick={() => shift(1)} aria-label={t("cal.next")} className="rounded-full border border-white/10 px-3 py-1.5 text-sm font-bold text-muted hover:text-text">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-muted">
        {WEEKDAYS.map((d) => (
          <span key={d}>{t(d)}</span>
        ))}
      </div>
      <div className="grid gap-1">
        {weeks.map((w, i) => (
          <div key={i} className="grid grid-cols-7 gap-1">
            {w.map((c, j) => (
              <div
                key={j}
                aria-label={c.key ? (c.trained ? t("cal.trained", { date: c.key }) : c.key) : undefined}
                className={`flex aspect-square items-center justify-center rounded-xl text-xs font-semibold ${
                  c.key === null
                    ? ""
                    : c.trained
                      ? "bg-[image:var(--gradient-lime)] text-accent-ink shadow-[0_0_12px_rgba(198,255,0,0.3)]"
                      : "bg-surface-2 text-muted"
                } ${c.today ? "ring-2 ring-accent ring-offset-2 ring-offset-card" : ""}`}
              >
                {c.day ?? ""}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">{t("cal.note")}</p>
    </Card>
  );
}

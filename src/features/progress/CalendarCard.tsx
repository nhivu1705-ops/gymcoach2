"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { monthGrid } from "@/lib/progress/calendar";
import { trainedDays, type SessionRecord } from "@/lib/progress/history";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

// Lịch tháng: ngày đã tập được tô lime. Lùi/tiến theo tháng.
export function CalendarCard({ sessions, todayKey }: { sessions: readonly SessionRecord[]; todayKey: string }) {
  const [y, m] = todayKey.split("-").map(Number);
  const [view, setView] = useState({ year: y, month: m });
  const trained = useMemo(() => trainedDays(sessions), [sessions]);
  const weeks = monthGrid(view.year, view.month, trained, todayKey);
  const shift = (delta: number) => {
    const d = new Date(view.year, view.month - 1 + delta, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() + 1 });
  };
  const count = weeks.flat().filter((c) => c.trained).length;
  const label = `Tháng ${view.month}/${view.year}`;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => shift(-1)} aria-label="Tháng trước" className="rounded-full border border-white/10 px-3 py-1.5 text-sm font-bold text-muted hover:text-text">‹</button>
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Lịch tập</div>
          <div className="font-black">{label} · {count} ngày</div>
        </div>
        <button type="button" onClick={() => shift(1)} aria-label="Tháng sau" className="rounded-full border border-white/10 px-3 py-1.5 text-sm font-bold text-muted hover:text-text">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-muted">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid gap-1">
        {weeks.map((w, i) => (
          <div key={i} className="grid grid-cols-7 gap-1">
            {w.map((c, j) => (
              <div
                key={j}
                aria-label={c.key ? `${c.key}${c.trained ? ", đã tập" : ""}` : undefined}
                className={`flex aspect-square items-center justify-center rounded-xl text-xs font-semibold ${
                  c.key === null
                    ? ""
                    : c.trained
                      ? "bg-[image:var(--gradient-lime)] text-accent-ink shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                      : "bg-surface-2 text-muted"
                } ${c.today ? "ring-2 ring-accent ring-offset-2 ring-offset-card" : ""}`}
              >
                {c.day ?? ""}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">Ô lime là ngày đã tập. Ô có viền là hôm nay.</p>
    </Card>
  );
}

"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { muscleHeatStats, type HeatLevel, type RegionId, type RegionStat } from "@/lib/progress/heatmap";
import type { SessionRecord } from "@/lib/progress/history";

// Màu lấy từ token trong globals.css. Chưa tập thì xám, tập 1 ngày thì lime đậm, từ 2 ngày thì lime nhạt.
const FILL: Record<HeatLevel, string> = {
  untrained: "var(--color-surface-2)",
  low: "color-mix(in srgb, var(--color-accent) 45%, var(--color-surface))",
  high: "var(--color-accent)",
};

const OUTLINE = "var(--color-border)";

interface Shape {
  region: RegionId;
  d: string;
}

// Hình mô phỏng đơn giản, viewBox 120 × 260 cho mỗi mặt. Mỗi vùng là một nhóm hình cùng màu.
const FRONT: Shape[] = [
  { region: "chest", d: "M36 58 Q60 50 84 58 L84 84 Q60 92 36 84 Z" },
  { region: "arms", d: "M22 62 L34 60 L32 132 L20 132 Z" },
  { region: "arms", d: "M86 62 L98 60 L100 132 L88 132 Z" },
  { region: "core", d: "M46 90 L74 90 L76 138 L44 138 Z" },
  { region: "hips", d: "M40 140 L80 140 L84 166 L36 166 Z" },
  { region: "legs", d: "M38 168 L58 168 L56 240 L38 240 Z" },
  { region: "legs", d: "M62 168 L82 168 L82 240 L64 240 Z" },
];

const BACK: Shape[] = [
  { region: "back", d: "M42 56 Q60 50 78 56 L80 130 Q60 138 40 130 Z" },
  { region: "arms", d: "M22 62 L34 60 L32 132 L20 132 Z" },
  { region: "arms", d: "M86 62 L98 60 L100 132 L88 132 Z" },
  { region: "hips", d: "M38 140 L82 140 L84 168 L36 168 Z" },
  { region: "legs", d: "M38 170 L58 170 L56 240 L38 240 Z" },
  { region: "legs", d: "M62 170 L82 170 L82 240 L64 240 Z" },
];

const BODY_OUTLINE = "M60 6 Q76 6 76 26 Q76 42 66 48 L74 52 Q100 56 104 70 L104 136 L92 240 L86 250 L66 250 L60 240 L54 250 L34 250 L28 240 L16 136 L16 70 Q20 56 46 52 L54 48 Q44 42 44 26 Q44 6 60 6 Z";

function Figure({
  shapes,
  stats,
  active,
  onPick,
  label,
  offset,
}: {
  shapes: Shape[];
  stats: Record<RegionId, RegionStat>;
  active: RegionId | null;
  onPick: (r: RegionId) => void;
  label: string;
  offset: number;
}) {
  return (
    <g transform={`translate(${offset} 0)`} aria-label={label}>
      <path d={BODY_OUTLINE} fill="none" stroke={OUTLINE} strokeWidth={1.5} />
      {shapes.map((s, i) => {
        const stat = stats[s.region];
        const isActive = active === s.region;
        return (
          <path
            key={`${s.region}-${i}`}
            d={s.d}
            fill={FILL[stat.level]}
            stroke={isActive ? "var(--color-text)" : "none"}
            strokeWidth={isActive ? 2 : 0}
            role="button"
            tabIndex={0}
            aria-label={`${stat.label}: ${stat.sets} hiệp trong 7 ngày`}
            className="cursor-pointer transition-opacity hover:opacity-80 focus:outline-none"
            onClick={() => onPick(s.region)}
            onMouseEnter={() => onPick(s.region)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") onPick(s.region);
            }}
          />
        );
      })}
    </g>
  );
}

export function MuscleHeatmap({ sessions, todayKey }: { sessions: readonly SessionRecord[]; todayKey: string }) {
  const stats = muscleHeatStats(sessions, todayKey, 7);
  const byId = Object.fromEntries(stats.map((s) => [s.id, s])) as Record<RegionId, RegionStat>;
  const [active, setActive] = useState<RegionId | null>(null);
  const current = active ? byId[active] : null;

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Bản đồ nhóm cơ</div>
        <p className="mt-1 text-sm text-muted">7 ngày gần nhất. Chạm vào một vùng để xem số hiệp.</p>
      </div>

      <div className="flex justify-center">
        <svg viewBox="0 0 240 260" className="h-72 w-auto max-w-full" role="img" aria-label="Hình người trước và sau, tô theo nhóm cơ đã tập">
          <Figure shapes={FRONT} stats={byId} active={active} onPick={setActive} label="Mặt trước" offset={0} />
          <Figure shapes={BACK} stats={byId} active={active} onPick={setActive} label="Mặt sau" offset={120} />
          <text x={60} y={256} textAnchor="middle" className="fill-current text-[9px]" style={{ fill: "var(--color-muted)" }}>Trước</text>
          <text x={180} y={256} textAnchor="middle" style={{ fill: "var(--color-muted)", fontSize: 9 }}>Sau</text>
        </svg>
      </div>

      <div className="min-h-12 rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm">
        {current ? (
          <>
            <div className="font-bold">{current.label}</div>
            <div className="text-muted">
              {current.sets} hiệp trong {current.days} ngày tập
              {current.level === "untrained" ? " · chưa tập vùng này" : ""}
            </div>
          </>
        ) : (
          <div className="text-muted">Chưa chọn vùng nào.</div>
        )}
      </div>

      <div className="flex flex-wrap gap-3 text-xs text-muted">
        <Legend color={FILL.untrained} label="Chưa tập" />
        <Legend color={FILL.low} label="1 ngày" />
        <Legend color={FILL.high} label="2 ngày trở lên" />
      </div>
    </Card>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block h-3 w-3 rounded-sm" style={{ background: color }} aria-hidden />
      {label}
    </span>
  );
}

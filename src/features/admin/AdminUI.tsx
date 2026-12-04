"use client";

import type { ReactNode } from "react";

/** Ô số liệu dùng chung cho các trang admin. */
export function StatTile({ label, value, hint, tone = "default" }: { label: string; value: ReactNode; hint?: string; tone?: "default" | "accent" | "warn" }) {
  const valueClass = tone === "accent" ? "text-accent" : tone === "warn" ? "text-warn" : "text-text";
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-white/[0.08] bg-card p-4 shadow-lg shadow-black/20 backdrop-blur-md">
      <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</div>
      <div className={`text-2xl font-black leading-[1.2] tabular-nums ${valueClass}`}>{value}</div>
      {hint && <div className="text-xs text-muted">{hint}</div>}
    </div>
  );
}

/** Tiêu đề mục trong một trang admin. */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{children}</h2>;
}

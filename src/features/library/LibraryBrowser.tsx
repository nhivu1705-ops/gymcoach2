"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DIFFICULTY_LABEL, GROUP_FILTERS } from "@/data/exercises";
import { FIGURES } from "@/data/figures";
import { PoseFigure } from "./PoseFigure";
import { filterExercises } from "@/lib/library/filter";
import type { Exercise, MuscleGroup } from "@/types/exercise";

export function LibraryBrowser({ exercises }: { exercises: Exercise[] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<MuscleGroup | "all">("all");
  const results = useMemo(() => filterExercises(exercises, { query, group }), [exercises, query, group]);

  return (
    <div className="flex flex-col gap-4">
      <label className="block">
        <span className="sr-only">Tìm bài tập</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo tên hoặc nhóm cơ, ví dụ: chống đẩy, plank"
          className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
        />
      </label>

      <div role="group" aria-label="Lọc theo nhóm cơ" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {GROUP_FILTERS.map((f) => {
          const active = f.value === group;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={active}
              onClick={() => setGroup(f.value)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                active ? "border-text bg-text text-bg" : "border-white/10 text-muted hover:border-white/25 hover:text-text"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        {results.length} bài tập
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          Không có bài nào khớp. Thử từ khoá khác hoặc chọn &quot;Tất cả&quot;.
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((e) => (
            <li key={e.id}>
              <ExerciseCard exercise={e} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Chấm màu theo độ khó: xanh ngọc, hổ phách, san hô (dùng token màu có sẵn)
const DIFFICULTY_DOT: Record<Exercise["difficulty"], string> = {
  basic: "bg-ok",
  intermediate: "bg-warn",
  advanced: "bg-danger",
};

function ExerciseCard({ exercise: e }: { exercise: Exercise }) {
  // Chỉ hiện tên tiếng Anh khi khác tên tiếng Việt, tránh lặp "Squat / Squat"
  const showEn = e.nameEn.trim().toLowerCase() !== e.nameVi.trim().toLowerCase();
  const hasFigure = e.id in FIGURES;
  return (
    <Link
      href={`/library/${e.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-card bg-gradient-to-b from-white/[0.04] to-transparent transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_12px_32px_rgba(16,185,129,0.08)]"
    >
      <div className="relative flex h-40 items-center justify-center overflow-hidden border-b border-white/[0.06] bg-zinc-950 bg-grid">
        {hasFigure ? (
          <PoseFigure exerciseId={e.id} label={e.nameVi} compact />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 text-xl font-black text-muted">
            {e.nameVi.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-bold leading-tight">{e.nameVi}</div>
            {showEn && <div className="text-xs text-muted">{e.nameEn}</div>}
          </div>
          {e.aiSupported && (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/30 bg-white/[0.06] px-2 py-0.5 text-[11px] font-bold text-accent backdrop-blur-sm">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_6px_var(--color-accent)]" />
              AI
            </span>
          )}
        </div>
        <p className="line-clamp-2 text-sm text-muted">{e.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className={`h-2 w-2 rounded-full ${DIFFICULTY_DOT[e.difficulty]}`} />
            {DIFFICULTY_LABEL[e.difficulty]}
          </span>
          <span className="rounded-md border border-white/10 px-2 py-0.5">{e.primary[0]}</span>
          <span>{e.equipment.length ? e.equipment.join(", ") : "Không cần dụng cụ"}</span>
        </div>
      </div>
    </Link>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GROUP_FILTERS } from "@/data/exercises";
import { localizedExercise } from "@/data/exercises-en";
import { FIGURES } from "@/data/figures";
import { PoseFigure } from "./PoseFigure";
import { EXERCISE_PHOTOS } from "@/data/exercise-photos";
import { filterExercises } from "@/lib/library/filter";
import type { Exercise, MuscleGroup } from "@/types/exercise";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { DIFFICULTY_KEY, GROUP_KEY } from "@/features/i18n/labelKeys";

export function LibraryBrowser({ exercises }: { exercises: Exercise[] }) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<MuscleGroup | "all">("all");
  const results = useMemo(() => filterExercises(exercises, { query, group }), [exercises, query, group]);

  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-14 z-20 -mx-1 flex flex-col gap-3 bg-bg/95 px-1 py-2 backdrop-blur md:top-0">
      <label className="block">
        <span className="sr-only">{t("lib.search.label")}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("lib.search.placeholder")}
          className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
        />
      </label>

      <div role="group" aria-label={t("lib.filter.aria")} className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {GROUP_FILTERS.map((f) => {
          const active = f.value === group;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={active}
              onClick={() => setGroup(f.value)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                active ? "border-text bg-text text-bg" : "border-border text-muted hover:border-border hover:text-text"
              }`}
            >
              {t(GROUP_KEY[f.value])}
            </button>
          );
        })}
      </div>
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        {t("lib.count", { n: results.length })}
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          {t("lib.empty")}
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
  const { t, locale } = useLocale();
  const copy = localizedExercise(e, locale);
  // Chỉ hiện tên tiếng Anh khi khác tên tiếng Việt, tránh lặp "Squat / Squat"
  const showEn = e.nameEn.trim().toLowerCase() !== e.nameVi.trim().toLowerCase();
  const hasFigure = e.id in FIGURES;
  return (
    <Link
      href={`/library/${e.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-card bg-gradient-to-b from-white/[0.04] to-transparent transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_12px_32px_rgba(198,255,0,0.08)]"
    >
      <div className={`relative flex items-center justify-center overflow-hidden border-b border-white/[0.06] bg-surface bg-grid ${EXERCISE_PHOTOS[e.id] ? "" : "h-40"}`}>
        {EXERCISE_PHOTOS[e.id] ? (
          // Ảnh tĩnh đã nén trong public/, dùng img thường. Alt rỗng vì tên bài đã hiện ngay dưới.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={EXERCISE_PHOTOS[e.id]} alt="" className="block h-auto w-full" />
        ) : hasFigure ? (
          <PoseFigure exerciseId={e.id} label={e.nameVi} compact />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border text-xl font-black text-muted">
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
        <p className="line-clamp-2 text-sm text-muted">{copy.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className={`h-2 w-2 rounded-full ${DIFFICULTY_DOT[e.difficulty]}`} />
            {t(DIFFICULTY_KEY[e.difficulty])}
          </span>
          <span className="rounded-md border border-border px-2 py-0.5">{copy.primary[0]}</span>
          <span>{e.equipment.length ? e.equipment.join(", ") : t("lib.noEquip")}</span>
        </div>
      </div>
    </Link>
  );
}

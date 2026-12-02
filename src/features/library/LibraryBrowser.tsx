"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DIFFICULTY_LABEL, GROUP_FILTERS } from "@/data/exercises";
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
                active ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface text-muted hover:text-text"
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
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((e) => (
            <li key={e.id}>
              <Link
                href={`/library/${e.id}`}
                className="flex h-full flex-col gap-2 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold">{e.nameVi}</div>
                    <div className="text-xs text-muted">{e.nameEn}</div>
                  </div>
                  {e.aiSupported && (
                    <span className="shrink-0 rounded-md bg-accent/15 px-2 py-0.5 text-[11px] font-bold text-accent">AI</span>
                  )}
                </div>
                <p className="text-sm text-muted">{e.summary}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-1 text-[11px] text-muted">
                  <span className="rounded-md border border-border px-2 py-0.5">{DIFFICULTY_LABEL[e.difficulty]}</span>
                  <span className="rounded-md border border-border px-2 py-0.5">{e.primary[0]}</span>
                  <span className="rounded-md border border-border px-2 py-0.5">
                    {e.equipment.length ? e.equipment.join(", ") : "Không cần dụng cụ"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

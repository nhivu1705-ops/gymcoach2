"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { demoVideoFor } from "@/data/demo-videos";
import { FIGURES } from "@/data/figures";
import { EXERCISES as AI_EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { GOALS, HOLD_TARGET_SEC, isHoldExercise } from "@/lib/session/plan";
import { PoseFigure } from "./PoseFigure";
import { EXERCISE_PHOTOS } from "@/data/exercise-photos";
import type { Exercise } from "@/types/exercise";
import { ACE_EXERCISE_LIBRARY_URL } from "@/data/guide-links";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { DIFFICULTY_KEY } from "@/features/i18n/labelKeys";
import { tutorialUrl } from "@/lib/library/youtube";

// Liều gợi ý theo mục tiêu nền tảng, dùng chung cho mọi bài
function prescriptionOf(exercise: Exercise) {
  const base = GOALS.base;
  const isHold = exercise.aiSupported && exercise.id in AI_EXERCISES && isHoldExercise(exercise.id as ExerciseId);
  return {
    sets: base.sets,
    value: isHold ? HOLD_TARGET_SEC.base : base.targetReps,
    isHold,
    restSec: base.restSec,
  };
}

export function ExerciseDetail({ exercise }: { exercise: Exercise }) {
  const { t, locale } = useLocale();
  const exerciseName = locale === "en" ? exercise.nameEn : exercise.nameVi;
  const rx = prescriptionOf(exercise);
  const hasFigure = exercise.id in FIGURES;
  const demo = demoVideoFor(exercise.id);
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-5 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col gap-5">
        {EXERCISE_PHOTOS[exercise.id] && (
          <Card className="overflow-hidden p-0">
            {/* Ảnh tĩnh đã nén sẵn trong public/, không đi qua bộ tối ưu của Next nên dùng img thường. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={EXERCISE_PHOTOS[exercise.id]} alt={t("lib.pose.aria", { label: exercise.nameVi })} className="block w-full" />
          </Card>
        )}
        <Card className="bg-grid flex flex-col items-center gap-3 overflow-hidden p-6">
          {hasFigure ? (
            <PoseFigure exerciseId={exercise.id} label={exercise.nameVi} />
          ) : (
            <div className="flex h-40 w-40 items-center justify-center rounded-full border border-border text-5xl font-black text-muted">
              {exercise.nameVi.charAt(0).toUpperCase()}
            </div>
          )}
        </Card>

        {demo && (
          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-black">{t("lib.demo.title")}</h2>
              <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] font-semibold text-muted">{t("lib.demo.badge")}</span>
            </div>
            {demo.src && (
              <video
                src={demo.src}
                controls
                playsInline
                preload="metadata"
                aria-label={t("lib.demo.aria", { name: exerciseName })}
                className="w-full rounded-xl bg-black"
              />
            )}
            <p className="text-xs leading-relaxed text-muted">{demo.note}</p>
            {demo.viewUrl && (
              <a
                href={demo.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-surface-2 px-4 py-2.5 text-center text-sm font-bold text-text transition-colors hover:bg-surface-2"
              >
                {t("lib.demo.canva")}
              </a>
            )}
          </Card>
        )}

        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-muted">
              <span aria-hidden className={`h-2 w-2 rounded-full ${exercise.difficulty === "basic" ? "bg-ok" : exercise.difficulty === "intermediate" ? "bg-warn" : "bg-danger"}`} />
              {t(DIFFICULTY_KEY[exercise.difficulty])}
            </span>
            <span className="rounded-full border border-border px-2.5 py-1 text-muted">
              {exercise.equipment.length ? exercise.equipment.join(", ") : t("lib.noEquip")}
            </span>
          </div>
          <p className="text-sm text-muted">{exercise.summary}</p>
          <div className="grid grid-cols-3 gap-2">
            <Stat label={t("lib.stat.sets")} value={`${rx.sets}`} />
            <Stat label={rx.isHold ? t("lib.stat.hold") : t("lib.stat.reps")} value={`${rx.value}${rx.isHold ? "s" : ""}`} />
            <Stat label={t("lib.stat.rest")} value={`${rx.restSec}s`} />
          </div>
          <p className="text-xs text-muted">{t("lib.rx.note")}</p>
        </Card>

        <a
          href={tutorialUrl(exercise)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-2xl border border-border bg-card px-5 py-3 text-center text-sm font-bold text-text transition-colors hover:border-accent"
        >
          {t("lib.youtube")}
        </a>

        {exercise.aiSupported ? (
          <Link href={`/coach?exercise=${exercise.id}`} className="rounded-2xl bg-accent px-5 py-4 text-center text-base font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)]">
            {t("lib.aiNow")}
          </Link>
        ) : (
          <div aria-disabled="true" className="rounded-2xl border border-border bg-card px-5 py-4 text-center text-base font-bold text-muted">
            {t("lib.soon")}
          </div>
        )}

        <Link href="/library" className="text-center text-sm font-semibold text-muted hover:text-text">
          {t("lib.back")}
        </Link>
      </div>

      <div className="flex flex-col gap-5">
        <Card className="flex flex-col gap-4">
          <h2 className="font-black">{t("lib.howTo")}</h2>
          <ol className="flex flex-col gap-3">
            {exercise.steps.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-black text-accent">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="flex flex-col gap-3 border-danger/30">
          <h2 className="font-black text-danger">{t("lib.mistakes")}</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {exercise.mistakes.map((m) => (
              <li key={m} className="flex gap-2">
                <span aria-hidden="true" className="text-danger">•</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="flex flex-col gap-2 text-sm">
          <h2 className="font-black">{t("lib.more")}</h2>
          <a href={ACE_EXERCISE_LIBRARY_URL} target="_blank" rel="noopener noreferrer" className="w-fit font-semibold text-accent hover:underline">
            {t("lib.aceLink")}
          </a>
        </Card>

        <Card className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">{t("lib.primary")}</div>
            <div className="mt-1">{exercise.primary.join(", ")}</div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">{t("lib.secondary")}</div>
            <div className="mt-1">{exercise.secondary.join(", ")}</div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-surface-2 px-3 py-3 text-center">
      <div className="text-xs text-muted">{label}</div>
      <div className="text-xl font-black">{value}</div>
    </div>
  );
}

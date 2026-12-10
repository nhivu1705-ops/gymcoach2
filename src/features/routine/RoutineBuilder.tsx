"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { exerciseNameFor } from "@/features/i18n/exerciseName";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { isHoldExercise } from "@/lib/session/plan";
import {
  isRoutineList,
  moveItem,
  newRoutineId,
  ROUTINES_KEY,
  type Routine,
  type RoutineItem,
  validateRoutine,
  type RoutineError,
} from "@/lib/routine/routine";
import type { Exercise } from "@/types/exercise";

const EMPTY: Routine[] = [];

/** Các bài AI có thể đưa vào buổi tập tùy chỉnh. */
function aiExercises(list: readonly Exercise[]): Exercise[] {
  return list.filter((e) => e.aiSupported && e.id in EXERCISES);
}

export function RoutineBuilder({ library }: { library: Exercise[] }) {
  const { t, locale } = useLocale();
  const [routines, setRoutines] = useStoredValue<Routine[]>(ROUTINES_KEY, isRoutineList, EMPTY);
  const options = aiExercises(library);
  const [name, setName] = useState("");
  const [items, setItems] = useState<RoutineItem[]>([]);
  const [pick, setPick] = useState<ExerciseId>((options[0]?.id ?? "squat") as ExerciseId);
  const [sets, setSets] = useState(2);
  const [target, setTarget] = useState(10);
  const [rest, setRest] = useState(45);
  const [errors, setErrors] = useState<RoutineError[]>([]);

  const isHold = (id: ExerciseId) => isHoldExercise(id);

  const addItem = () => {
    const next = [...items, { exercise: pick, sets, target, restSec: rest }];
    setItems(next);
    setErrors([]);
  };

  const save = () => {
    const errs = validateRoutine({ name, items });
    setErrors(errs);
    if (errs.length) return;
    setRoutines([...routines, { id: newRoutineId(), name: name.trim(), items }]);
    setName("");
    setItems([]);
  };

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("rt.title")}</h2>
        <p className="mt-1 text-sm text-muted">{t("rt.desc")}</p>
      </div>

      <Card className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">{t("rt.name")}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("rt.namePh")} className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text" />
        </label>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <label className="col-span-2 flex flex-col gap-1">
            <span className="text-muted">{t("rt.add")}</span>
            <select value={pick} onChange={(e) => setPick(e.target.value as ExerciseId)} className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text">
              {options.map((e) => (
                <option key={e.id} value={e.id}>
                  {exerciseNameFor(e.id as ExerciseId, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-muted">{t("rt.sets")}</span>
            <input type="number" min={1} max={10} value={sets} onChange={(e) => setSets(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-muted">{isHold(pick) ? t("rt.holdUnit") : t("rt.repUnit")}</span>
            <input type="number" min={1} value={target} onChange={(e) => setTarget(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-muted">{t("rt.rest")}</span>
            <input type="number" min={0} value={rest} onChange={(e) => setRest(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
          </label>
          <button type="button" onClick={addItem} className="self-end rounded-xl border border-accent px-3 py-2.5 font-bold text-accent">
            {t("rt.addToSession")}
          </button>
        </div>

        {items.length > 0 && (
          <ol className="flex flex-col divide-y divide-border text-sm">
            {items.map((it, i) => (
              <li key={`${it.exercise}-${i}`} className="flex items-center justify-between gap-2 py-2">
                <span>
                  {i + 1}. {exerciseNameFor(it.exercise, locale)}
                  <span className="block text-xs text-muted">
                    {t("rt.summary", { sets: it.sets, target: it.target, unit: isHold(it.exercise) ? t("rt.unit.sec") : t("rt.unit.rep"), rest: it.restSec })}
                  </span>
                </span>
                <span className="flex gap-1">
                  <button type="button" aria-label={t("rt.up")} onClick={() => setItems(moveItem(items, i, -1))} className="rounded-md border border-border px-2 py-1 text-xs">↑</button>
                  <button type="button" aria-label={t("rt.down")} onClick={() => setItems(moveItem(items, i, 1))} className="rounded-md border border-border px-2 py-1 text-xs">↓</button>
                  <button type="button" aria-label={t("rt.delete")} onClick={() => setItems(items.filter((_, j) => j !== i))} className="rounded-md border border-danger/50 px-2 py-1 text-xs text-danger">×</button>
                </span>
              </li>
            ))}
          </ol>
        )}

        {errors.length > 0 && (
          <ul role="alert" className="flex flex-col gap-1 text-sm text-danger">
            {errors.map((e) => (
              <li key={e.key}>{t(e.key, e.vars)}</li>
            ))}
          </ul>
        )}
        <button type="button" onClick={save} className="rounded-full bg-accent px-4 py-3 text-sm font-black text-accent-ink">
          {t("rt.save")}
        </button>
      </Card>

      {routines.length > 0 && (
        <ul className="flex flex-col gap-2">
          {routines.map((r) => (
            <li key={r.id}>
              <Card className="flex items-center justify-between gap-3 p-4">
                <div>
                  <div className="font-bold">{r.name}</div>
                  <div className="text-xs text-muted">{r.items.map((i) => exerciseNameFor(i.exercise, locale)).join(" → ")}</div>
                </div>
                <span className="flex shrink-0 gap-2">
                  <Link href={`/coach?routine=${r.id}`} className="rounded-full bg-accent px-3 py-2 text-sm font-black text-accent-ink">
                    {t("rt.start")}
                  </Link>
                  <button type="button" onClick={() => setRoutines(routines.filter((x) => x.id !== r.id))} className="rounded-xl border border-border px-3 py-2 text-sm text-muted">
                    {t("rt.delete")}
                  </button>
                </span>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

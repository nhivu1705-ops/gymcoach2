"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import {
  isOnboarding,
  MINUTES_OPTIONS,
  ONBOARDING_KEY,
  type Equipment,
  type FitnessLevel,
  type Onboarding,
} from "@/lib/onboarding/onboarding";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { EXERCISES as LIBRARY } from "@/data/exercises";
import type { Exercise as LibraryExercise } from "@/types/exercise";
import { CLUSTER_ORDER, type Cluster } from "@/lib/planner/adaptivePlanner";
import { HISTORY_KEY, isSessionRecord, localDateKey, type SessionRecord } from "@/lib/progress/history";
import { daysSinceLastTraining, isReturnFromLayoff } from "@/lib/program/layoff";
import { parseTime } from "@/lib/reminder/reminder";
import { bmiCategory, bmiOf, suggestsLowImpact, type BmiCategory } from "@/lib/body/bmi";
import { newRoutineId, ROUTINES_KEY, isRoutineList, type Routine } from "@/lib/routine/routine";
import { GOALS, isHoldExercise, type Goal } from "@/lib/session/plan";
import { INJURY_ZONES, toggleZone } from "@/lib/session/injury";
import {
  buildProgram,
  programInputFromOnboarding,
  DAYS_PER_WEEK_RANGE,
  isProgram,
  PROGRAM_KEY,
  PROGRAM_WEEKS,
  programDayRoutine,
  type Program,
  type ProgramInput,
} from "@/lib/program/program";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { buildProgramIcs, isDateKey } from "@/lib/program/calendar";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { Locale, MessageKey } from "@/lib/i18n/i18n";

const EMPTY_ROUTINES: Routine[] = [];
const EMPTY_HISTORY: SessionRecord[] = [];
const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);
const noopSubscribe = () => () => {};
const isProgramOrNull = (v: unknown): v is Program | null => v === null || isProgram(v);
const isOnboardingOrNull = (v: unknown): v is Onboarding | null => v === null || isOnboarding(v);

const DEFAULT_FORM: ProgramInput = {
  goal: "base",
  level: "beginner",
  daysPerWeek: 3,
  minutesPerSession: 15,
  equipment: "floor",
  injuries: [],
  focus: [],
};

// Các khoá nhãn dùng chung với bảng hỏi ban đầu (ob.*) để không dịch lặp lại.
const LEVEL_KEY: Record<FitnessLevel, MessageKey> = { beginner: "ob.level.beginner", intermediate: "ob.level.intermediate", advanced: "ob.level.advanced" };
const EQUIPMENT_KEY: Record<Equipment, MessageKey> = { floor: "ob.equipment.floor", dumbbell: "ob.equipment.dumbbell", gym: "ob.equipment.gym" };
const INJURY_KEY: Record<InjuryZone, MessageKey> = { knee: "ob.injury.knee", wrist: "ob.injury.wrist", lowerBack: "ob.injury.lowerBack", shoulder: "ob.injury.shoulder" };
const GOAL_KEY: Record<Goal, { label: MessageKey; desc: MessageKey }> = {
  base: { label: "prog.goal.base.label", desc: "prog.goal.base.desc" },
  fatloss: { label: "prog.goal.fatloss.label", desc: "prog.goal.fatloss.desc" },
  muscle: { label: "prog.goal.muscle.label", desc: "prog.goal.muscle.desc" },
};
const CLUSTER_KEY: Record<Cluster, MessageKey> = { lower: "prog.cluster.lower", upper: "prog.cluster.upper", core: "prog.cluster.core", cardio: "prog.cluster.cardio" };
const BMI_KEY: Record<BmiCategory, MessageKey> = { under: "prog.bmi.under", normal: "prog.bmi.normal", over: "prog.bmi.over", obese: "prog.bmi.obese" };

function unitFor(id: ExerciseId, t: (k: MessageKey) => string): string {
  return isHoldExercise(id) ? t("prog.unit.sec") : t("prog.unit.rep");
}

// Tên bài lấy từ thư viện (có nameEn); bài không có trong thư viện thì dùng tên kỹ thuật.
function exerciseName(id: ExerciseId, locale: Locale): string {
  const found: LibraryExercise | undefined = LIBRARY.find((x) => x.id === id);
  if (!found) return EXERCISES[id].name;
  return locale === "en" ? found.nameEn : found.nameVi;
}

export function ProgramApp() {
  const { t, locale } = useLocale();
  const [program, setProgram] = useStoredValue<Program | null>(PROGRAM_KEY, isProgramOrNull, null);
  const [routines, setRoutines] = useStoredValue<Routine[]>(ROUTINES_KEY, isRoutineList, EMPTY_ROUTINES);
  const [onboarding] = useStoredValue<Onboarding | null>(ONBOARDING_KEY, isOnboardingOrNull, null);
  const [history] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY_HISTORY);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProgramInput>(DEFAULT_FORM);
  const [week, setWeek] = useState(0);
  // Chiều cao và cân nặng chỉ dùng để tính BMI trên màn này, không lưu riêng.
  const [heightCm, setHeightCm] = useState(170);
  // Cân nặng lấy từ bảng hỏi; chỉ khi người dùng nhập tay mới giữ giá trị riêng (onboarding đọc sau khi mount).
  const [weightOverride, setWeightOverride] = useState<number | null>(null);
  const weightKg = weightOverride ?? onboarding?.weightKg ?? 65;
  const bmi = bmiOf(weightKg, heightCm);
  const bmiGroup = bmi === null ? null : bmiCategory(bmi);
  // Ngày hôm nay đọc từ máy người dùng, không đọc lúc build; chưa chọn thì dùng hôm nay
  const today = useSyncExternalStore(noopSubscribe, () => localDateKey(new Date()), () => "");
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const calDate = pickedDate ?? today;
  // Tự bật khi đã nghỉ đủ lâu, nhưng người dùng chọn tay thì giữ lựa chọn đó
  const since = daysSinceLastTraining(history, today);
  const layoff = isReturnFromLayoff(history, today);
  const returnOn = form.returnToTraining ?? layoff;
  const [calTime, setCalTime] = useState("18:00");
  const router = useRouter();

  const startEditing = () => {
    setForm(program ? program.input : onboarding ? programInputFromOnboarding(onboarding) : DEFAULT_FORM);
    setEditing(true);
  };

  const create = () => {
    const next = buildProgram({ ...form, returnToTraining: returnOn }, newRoutineId(), localDateKey(new Date()));
    setProgram(next);
    setWeek(0);
    setEditing(false);
  };

  const openDay = (day: number) => {
    if (!program) return;
    const r = programDayRoutine(program, week, day);
    setRoutines([...routines.filter((x) => x.id !== r.id), r]);
    router.push(`/coach?routine=${encodeURIComponent(r.id)}`);
  };

  const showForm = editing || !program;

  const exportCalendar = () => {
    if (!program) return;
    const parsed = parseTime(calTime);
    if (!parsed || !isDateKey(calDate)) return;
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ics = buildProgramIcs(program, { startDate: calDate, hour: parsed.hour, minute: parsed.minute, stamp });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "gymcoach-lo-trinh.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        eyebrow={t("prog.header.eyebrow")}
        title={t("prog.header.title")}
        description={t("prog.header.desc")}
        action={
          program && !showForm ? (
            <button type="button" onClick={startEditing} className="rounded-full border border-border bg-card px-4 py-2.5 text-sm font-bold text-foreground">
              {t("prog.newPlan")}
            </button>
          ) : null
        }
      />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        {showForm ? (
          <Card>
            <div className="flex flex-col gap-5">
              {onboarding && (
                <button
                  type="button"
                  onClick={() => setForm(programInputFromOnboarding(onboarding))}
                  className="w-fit rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted hover:text-foreground"
                >
                  {t("prog.refill")}
                </button>
              )}

              <Field label={t("prog.field.goal")}>
                <Choice
                  value={form.goal}
                  options={(Object.keys(GOALS) as Goal[]).map((g) => ({ value: g, label: t(GOAL_KEY[g].label), hint: t(GOAL_KEY[g].desc) }))}
                  onChange={(goal) => setForm({ ...form, goal })}
                />
              </Field>

              <Field label={t("prog.field.level")}>
                <Choice
                  value={form.level}
                  options={(Object.keys(LEVEL_KEY) as FitnessLevel[]).map((l) => ({ value: l, label: t(LEVEL_KEY[l]) }))}
                  onChange={(level) => setForm({ ...form, level })}
                />
              </Field>

              <Field label={t("prog.field.days")}>
                <Choice
                  value={form.daysPerWeek}
                  options={rangeOptions(DAYS_PER_WEEK_RANGE.min, DAYS_PER_WEEK_RANGE.max).map((n) => ({ value: n, label: t("prog.daysOpt", { n }) }))}
                  onChange={(daysPerWeek) => setForm({ ...form, daysPerWeek })}
                />
              </Field>

              <Field label={t("prog.field.minutes")}>
                <Choice
                  value={form.minutesPerSession}
                  options={MINUTES_OPTIONS.map((m) => ({ value: m, label: t("today.minutes", { n: m }) }))}
                  onChange={(minutesPerSession) => setForm({ ...form, minutesPerSession })}
                />
              </Field>

              <Field label={t("prog.field.equipment")}>
                <Choice
                  value={form.equipment}
                  options={(Object.keys(EQUIPMENT_KEY) as Equipment[]).map((e) => ({ value: e, label: t(EQUIPMENT_KEY[e]) }))}
                  onChange={(equipment) => setForm({ ...form, equipment })}
                />
              </Field>

              <Field label={t("prog.field.bmi")}>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1 text-xs text-muted">
                    {t("prog.height")}
                    <input type="number" min={100} max={250} value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="tap-target rounded-xl border border-border bg-surface-2 px-3 text-text" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs text-muted">
                    {t("prog.weight")}
                    <input type="number" min={30} max={300} value={weightKg} onChange={(e) => setWeightOverride(Number(e.target.value))} className="tap-target rounded-xl border border-border bg-surface-2 px-3 text-text" />
                  </label>
                </div>
                <div className="text-xs text-muted">
                  {bmi === null ? t("prog.bmi.empty") : t("prog.bmi.result", { bmi, group: t(BMI_KEY[bmiGroup!]) })}
                </div>
                {bmiGroup && suggestsLowImpact(bmiGroup) && form.lowImpact !== true && (
                  <button type="button" onClick={() => setForm({ ...form, lowImpact: true })} className="tap-target w-fit rounded-xl border border-accent px-4 text-sm font-bold text-accent">
                    {t("prog.bmi.applyLowImpact")}
                  </button>
                )}
              </Field>

              <Field label={t("prog.field.lowImpact")}>
                <Choice
                  value={form.lowImpact === true ? "yes" : "no"}
                  options={[
                    { value: "no", label: t("prog.no") },
                    { value: "yes", label: t("prog.yes") },
                  ]}
                  onChange={(v) => setForm({ ...form, lowImpact: v === "yes" })}
                />
              </Field>

              <Field label={t("prog.field.return")}>
                <Choice
                  value={returnOn ? "yes" : "no"}
                  options={[
                    { value: "no", label: t("prog.no") },
                    { value: "yes", label: t("prog.return.yes") },
                  ]}
                  onChange={(v) => setForm({ ...form, returnToTraining: v === "yes" })}
                />
                {since !== null && (
                  <div className="text-xs text-muted">
                    {t("prog.since", { n: since })}{layoff && form.returnToTraining === undefined ? t("prog.since.suggest") : ""}
                  </div>
                )}
              </Field>

              <Field label={t("prog.field.focus")}>
                <Toggles
                  selected={form.focus}
                  options={CLUSTER_ORDER.map((c) => ({ value: c, label: t(CLUSTER_KEY[c]) }))}
                  onToggle={(c) => setForm({ ...form, focus: form.focus.includes(c) ? form.focus.filter((x) => x !== c) : [...form.focus, c] })}
                />
              </Field>

              <Field label={t("prog.field.injury")}>
                <Toggles
                  selected={form.injuries}
                  options={INJURY_ZONES.map((z) => ({ value: z, label: t(INJURY_KEY[z]) }))}
                  onToggle={(z: InjuryZone) => setForm({ ...form, injuries: toggleZone(form.injuries, z) })}
                />
              </Field>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={create} className="rounded-full bg-accent px-5 py-3 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)]">
                  {t("prog.create")}
                </button>
                {program && (
                  <button type="button" onClick={() => setEditing(false)} className="rounded-full border border-border px-5 py-3 text-sm font-bold text-muted">
                    {t("prog.cancel")}
                  </button>
                )}
              </div>
            </div>
          </Card>
        ) : (
          <>
            <Card tone="lime">
              <div className="flex flex-col gap-1">
                <div className="text-xs font-black uppercase tracking-wider text-cta-ink/70">{t("prog.current")}</div>
                <div className="text-lg font-black text-cta-ink">{t("prog.programLabel", { goal: t(GOAL_KEY[program.input.goal].label), n: program.input.daysPerWeek })}</div>
                <div className="text-sm text-cta-ink/80">
                  {t("prog.minutesLine", { n: program.input.minutesPerSession, level: t(LEVEL_KEY[program.input.level]), equip: t(EQUIPMENT_KEY[program.input.equipment]) })}
                  {program.input.returnToTraining ? t("prog.returnTag") : ""}
                </div>
              </div>
            </Card>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("prog.pickWeek")}>
              {program.weeks.map((w) => (
                <button
                  key={w.index}
                  type="button"
                  role="tab"
                  aria-selected={week === w.index}
                  onClick={() => setWeek(w.index)}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${week === w.index ? "bg-accent text-accent-ink" : "border border-border bg-card text-muted"}`}
                >
                  {t("prog.week", { n: w.index + 1 })}
                  {w.deload ? t("prog.deloadTag") : ""}
                </button>
              ))}
            </div>

            {program.weeks[week].deload && (
              <p className="text-sm text-muted">{t("prog.deloadNote")}</p>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {program.weeks[week].days.map((d, i) => (
                <Card key={i}>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-black uppercase tracking-wider text-muted">{t("prog.session", { n: i + 1 })}</div>
                        <div className="font-black">{d.label}</div>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-muted">≈ {t("today.minutes", { n: d.estimatedMinutes })}</span>
                    </div>
                    <ul className="flex flex-col gap-1.5 text-sm">
                      {d.items.map((it) => (
                        <li key={it.exercise} className="flex justify-between gap-3">
                          <span>{exerciseName(it.exercise, locale)}</span>
                          <span className="shrink-0 text-muted">
                            {t("prog.setsLine", { sets: it.sets, target: it.target, unit: unitFor(it.exercise, t) })}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => openDay(i)} className="w-fit rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink">
                      {t("prog.openDay")}
                    </button>
                  </div>
                </Card>
              ))}
            </div>

            <Card>
              <div className="flex flex-col gap-3">
                <div className="text-sm font-bold">{t("prog.calendar.title")}</div>
                <p className="text-sm text-muted">
                  {t("prog.calendar.desc")}
                </p>
                <div className="flex flex-wrap items-end gap-3">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
                    {t("prog.calendar.first")}
                    <input type="date" value={calDate} onChange={(e) => setPickedDate(e.target.value)} className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
                    {t("prog.calendar.time")}
                    <input type="time" value={calTime} onChange={(e) => setCalTime(e.target.value)} className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground" />
                  </label>
                  <button
                    type="button"
                    onClick={exportCalendar}
                    disabled={!parseTime(calTime) || !isDateKey(calDate)}
                    className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40"
                  >
                    {t("prog.calendar.download")}
                  </button>
                </div>
                <p className="text-xs text-muted">{t("prog.calendar.note")}</p>
              </div>
            </Card>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
              <Link href="/library" className="font-bold text-accent hover:underline">{t("prog.library")}</Link>
              <button type="button" onClick={() => setProgram(null)} className="font-bold text-muted hover:text-foreground">
                {t("prog.delete")}
              </button>
            </div>
            <p className="text-xs text-muted">{t("prog.footer", { n: PROGRAM_WEEKS })}</p>
          </>
        )}
      </div>
    </>
  );
}

function rangeOptions(min: number, max: number): number[] {
  return Array.from({ length: max - min + 1 }, (_, i) => min + i);
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-sm font-bold">{label}</div>
      {children}
    </div>
  );
}

function Choice<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={value === o.value}
          title={o.hint}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-4 py-2 text-sm font-bold ${value === o.value ? "bg-accent text-accent-ink" : "border border-border bg-card text-muted"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Toggles<T extends string>({ selected, options, onToggle }: { selected: readonly T[]; options: { value: T; label: string }[]; onToggle: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(o.value)}
            className={`rounded-full px-4 py-2 text-sm font-bold ${on ? "bg-accent text-accent-ink" : "border border-border bg-card text-muted"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

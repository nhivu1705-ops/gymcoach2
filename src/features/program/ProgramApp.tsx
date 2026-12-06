"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import {
  EQUIPMENT_LABEL,
  isOnboarding,
  LEVEL_LABEL,
  MINUTES_OPTIONS,
  ONBOARDING_KEY,
  type Equipment,
  type FitnessLevel,
  type Onboarding,
} from "@/lib/onboarding/onboarding";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { CLUSTER_LABEL, CLUSTER_ORDER } from "@/lib/planner/adaptivePlanner";
import { HISTORY_KEY, isSessionRecord, localDateKey, type SessionRecord } from "@/lib/progress/history";
import { daysSinceLastTraining, isReturnFromLayoff } from "@/lib/program/layoff";
import { parseTime } from "@/lib/reminder/reminder";
import { BMI_LABEL, bmiCategory, bmiOf, suggestsLowImpact } from "@/lib/body/bmi";
import { newRoutineId, ROUTINES_KEY, isRoutineList, type Routine } from "@/lib/routine/routine";
import { GOALS, isHoldExercise, type Goal } from "@/lib/session/plan";
import { INJURY_LABEL, INJURY_ZONES, toggleZone } from "@/lib/session/injury";
import {
  buildProgram,
  DAYS_PER_WEEK_RANGE,
  isProgram,
  PROGRAM_KEY,
  PROGRAM_WEEKS,
  programDayRoutine,
  programLabel,
  type Program,
  type ProgramInput,
} from "@/lib/program/program";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { buildProgramIcs, isDateKey } from "@/lib/program/calendar";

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

function fromOnboarding(o: Onboarding): ProgramInput {
  return {
    goal: o.goal,
    level: o.level,
    daysPerWeek: o.daysPerWeek,
    minutesPerSession: o.minutesPerSession,
    equipment: o.equipment,
    injuries: [...o.injuries],
    focus: [],
  };
}

function setLabel(id: ExerciseId): string {
  return isHoldExercise(id) ? "giây" : "rep";
}

export function ProgramApp() {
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
    setForm(program ? program.input : onboarding ? fromOnboarding(onboarding) : DEFAULT_FORM);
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
        eyebrow="Lộ trình"
        title="Lộ trình cá nhân"
        description="Chọn mục tiêu, thời gian và dụng cụ, app sẽ xếp lộ trình 4 tuần có tăng dần và một tuần giảm tải. Bài đụng vùng đau sẽ không xuất hiện."
        action={
          program && !showForm ? (
            <button type="button" onClick={startEditing} className="rounded-full border border-border bg-card px-4 py-2.5 text-sm font-bold text-foreground">
              Tạo lộ trình mới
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
                  onClick={() => setForm(fromOnboarding(onboarding))}
                  className="w-fit rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted hover:text-foreground"
                >
                  Điền lại từ bảng hỏi ban đầu
                </button>
              )}

              <Field label="Mục tiêu">
                <Choice
                  value={form.goal}
                  options={(Object.keys(GOALS) as Goal[]).map((g) => ({ value: g, label: GOALS[g].label, hint: GOALS[g].description }))}
                  onChange={(goal) => setForm({ ...form, goal })}
                />
              </Field>

              <Field label="Trình độ">
                <Choice
                  value={form.level}
                  options={(Object.keys(LEVEL_LABEL) as FitnessLevel[]).map((l) => ({ value: l, label: LEVEL_LABEL[l] }))}
                  onChange={(level) => setForm({ ...form, level })}
                />
              </Field>

              <Field label="Số buổi mỗi tuần">
                <Choice
                  value={form.daysPerWeek}
                  options={rangeOptions(DAYS_PER_WEEK_RANGE.min, DAYS_PER_WEEK_RANGE.max).map((n) => ({ value: n, label: `${n} buổi` }))}
                  onChange={(daysPerWeek) => setForm({ ...form, daysPerWeek })}
                />
              </Field>

              <Field label="Thời gian mỗi buổi">
                <Choice
                  value={form.minutesPerSession}
                  options={MINUTES_OPTIONS.map((m) => ({ value: m, label: `${m} phút` }))}
                  onChange={(minutesPerSession) => setForm({ ...form, minutesPerSession })}
                />
              </Field>

              <Field label="Dụng cụ">
                <Choice
                  value={form.equipment}
                  options={(Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((e) => ({ value: e, label: EQUIPMENT_LABEL[e] }))}
                  onChange={(equipment) => setForm({ ...form, equipment })}
                />
              </Field>

              <Field label="Chỉ số cơ thể (BMI)">
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1 text-xs text-muted">
                    Chiều cao (cm)
                    <input type="number" min={100} max={250} value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="tap-target rounded-xl border border-border bg-surface-2 px-3 text-text" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs text-muted">
                    Cân nặng (kg)
                    <input type="number" min={30} max={300} value={weightKg} onChange={(e) => setWeightOverride(Number(e.target.value))} className="tap-target rounded-xl border border-border bg-surface-2 px-3 text-text" />
                  </label>
                </div>
                <div className="text-xs text-muted">
                  {bmi === null ? "Nhập chiều cao và cân nặng hợp lệ để xem BMI." : `BMI ${bmi} · ${BMI_LABEL[bmiGroup!]}. BMI chỉ là chỉ số sàng lọc.`}
                </div>
                {bmiGroup && suggestsLowImpact(bmiGroup) && form.lowImpact !== true && (
                  <button type="button" onClick={() => setForm({ ...form, lowImpact: true })} className="tap-target w-fit rounded-xl border border-accent px-4 text-sm font-bold text-accent">
                    Áp dụng: ưu tiên bài ít va đập
                  </button>
                )}
              </Field>

              <Field label="Bài ít va đập (không nhảy, không chạy)">
                <Choice
                  value={form.lowImpact === true ? "yes" : "no"}
                  options={[
                    { value: "no", label: "Không" },
                    { value: "yes", label: "Có" },
                  ]}
                  onChange={(v) => setForm({ ...form, lowImpact: v === "yes" })}
                />
              </Field>

              <Field label="Quay lại sau một thời gian nghỉ">
                <Choice
                  value={returnOn ? "yes" : "no"}
                  options={[
                    { value: "no", label: "Không" },
                    { value: "yes", label: "Có, tuần 1 nhẹ hơn" },
                  ]}
                  onChange={(v) => setForm({ ...form, returnToTraining: v === "yes" })}
                />
                {since !== null && (
                  <div className="text-xs text-muted">
                    Lần tập gần nhất cách đây {since} ngày.{layoff && form.returnToTraining === undefined ? " Nên chọn Có." : ""}
                  </div>
                )}
              </Field>

              <Field label="Ưu tiên nhóm cơ (không bắt buộc)">
                <Toggles
                  selected={form.focus}
                  options={CLUSTER_ORDER.map((c) => ({ value: c, label: CLUSTER_LABEL[c] }))}
                  onToggle={(c) => setForm({ ...form, focus: form.focus.includes(c) ? form.focus.filter((x) => x !== c) : [...form.focus, c] })}
                />
              </Field>

              <Field label="Vùng đang đau hoặc cần tránh (không bắt buộc)">
                <Toggles
                  selected={form.injuries}
                  options={INJURY_ZONES.map((z) => ({ value: z, label: INJURY_LABEL[z] }))}
                  onToggle={(z: InjuryZone) => setForm({ ...form, injuries: toggleZone(form.injuries, z) })}
                />
              </Field>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={create} className="rounded-full bg-accent px-5 py-3 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)]">
                  Tạo lộ trình 4 tuần
                </button>
                {program && (
                  <button type="button" onClick={() => setEditing(false)} className="rounded-full border border-border px-5 py-3 text-sm font-bold text-muted">
                    Huỷ
                  </button>
                )}
              </div>
            </div>
          </Card>
        ) : (
          <>
            <Card tone="lime">
              <div className="flex flex-col gap-1">
                <div className="text-xs font-black uppercase tracking-wider text-accent-ink/70">Đang theo</div>
                <div className="text-lg font-black text-accent-ink">{programLabel(program.input.goal, program.input.daysPerWeek)}</div>
                <div className="text-sm text-accent-ink/80">
                  {program.input.minutesPerSession} phút · {LEVEL_LABEL[program.input.level]} · {EQUIPMENT_LABEL[program.input.equipment]}
                  {program.input.returnToTraining ? " · quay lại sau nghỉ" : ""}
                </div>
              </div>
            </Card>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Chọn tuần">
              {program.weeks.map((w) => (
                <button
                  key={w.index}
                  type="button"
                  role="tab"
                  aria-selected={week === w.index}
                  onClick={() => setWeek(w.index)}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${week === w.index ? "bg-accent text-accent-ink" : "border border-border bg-card text-muted"}`}
                >
                  Tuần {w.index + 1}
                  {w.deload ? " · giảm tải" : ""}
                </button>
              ))}
            </div>

            {program.weeks[week].deload && (
              <p className="text-sm text-muted">Tuần này giảm một nửa số hiệp để cơ thể hồi phục. Tập nhẹ, đúng form là đủ.</p>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {program.weeks[week].days.map((d, i) => (
                <Card key={i}>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-black uppercase tracking-wider text-muted">Buổi {i + 1}</div>
                        <div className="font-black">{d.label}</div>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-muted">≈ {d.estimatedMinutes} phút</span>
                    </div>
                    <ul className="flex flex-col gap-1.5 text-sm">
                      {d.items.map((it) => (
                        <li key={it.exercise} className="flex justify-between gap-3">
                          <span>{EXERCISES[it.exercise].name}</span>
                          <span className="shrink-0 text-muted">
                            {it.sets} hiệp × {it.target} {setLabel(it.exercise)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => openDay(i)} className="w-fit rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink">
                      Tập buổi này
                    </button>
                  </div>
                </Card>
              ))}
            </div>

            <Card>
              <div className="flex flex-col gap-3">
                <div className="text-sm font-bold">Nhắc tập trên điện thoại</div>
                <p className="text-sm text-muted">
                  Tải file lịch rồi mở bằng app Lịch (Google Calendar, Lịch của iPhone hoặc Samsung). Mỗi buổi tập là một sự kiện, và app Lịch sẽ nhắc trước 10 phút.
                </p>
                <div className="flex flex-wrap items-end gap-3">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
                    Buổi đầu tiên
                    <input type="date" value={calDate} onChange={(e) => setPickedDate(e.target.value)} className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground" />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
                    Giờ tập
                    <input type="time" value={calTime} onChange={(e) => setCalTime(e.target.value)} className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground" />
                  </label>
                  <button
                    type="button"
                    onClick={exportCalendar}
                    disabled={!parseTime(calTime) || !isDateKey(calDate)}
                    className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40"
                  >
                    Tải file lịch (.ics)
                  </button>
                </div>
                <p className="text-xs text-muted">Nhắc theo các ngày tập trong tuần, không nhắc vào ngày nghỉ. Muốn nhắc mỗi ngày, bạn có thể đổi giờ tập trong app Lịch.</p>
              </div>
            </Card>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
              <Link href="/library" className="font-bold text-accent hover:underline">Xem thư viện bài tập</Link>
              <button type="button" onClick={() => setProgram(null)} className="font-bold text-muted hover:text-foreground">
                Xoá lộ trình
              </button>
            </div>
            <p className="text-xs text-muted">{PROGRAM_WEEKS} tuần: tuần 2 thêm một hiệp, tuần 3 thêm rep, tuần 4 giảm tải.</p>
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

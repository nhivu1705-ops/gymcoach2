"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  DAYS_RANGE,
  AGE_RANGE,
  AVOID_FOOD_OPTIONS,
  DEFAULT_ONBOARDING,
  EVENT_OPTIONS,
  EXTRA_GOAL_OPTIONS,
  LIFESTYLE_OPTIONS,
  PACE_OPTIONS,
  SLEEP_OPTIONS,
  WATER_OPTIONS,
  type AvoidFood,
  type Event,
  type ExtraGoal,
  type Lifestyle,
  type Pace,
  type Sleep,
  type Water,
  HEIGHT_RANGE,
  MINUTES_OPTIONS,
  NAME_MAX,
  hasBodyInfo,
  saveOnboarding,
  type Equipment,
  type FitnessLevel,
  type Onboarding,
  type Sex,
} from "@/lib/onboarding/onboarding";
import { INJURY_ZONES, saveInjuries, toggleZone } from "@/lib/session/injury";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { writeJSON } from "@/lib/storage";
import { buildProgram, programInputFromOnboarding, saveProgram } from "@/lib/program/program";
import { newRoutineId } from "@/lib/routine/routine";
import { NUTRITION_PROFILE_KEY, nutritionProfileFromOnboarding } from "@/lib/onboarding/nutrition-profile";
import { localDateKey } from "@/lib/progress/history";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";
import { DreamChoice } from "./DreamChoice";
import { PlanBuilding } from "./PlanBuilding";

const GOAL_KEY = "gymcoach.goal.v1";
const TOTAL_STEPS = 16;

// Nhãn hiển thị lấy từ khoá dịch; giá trị lưu trong dữ liệu vẫn là mã (ví dụ "office").
const LEVEL_KEY: Record<FitnessLevel, MessageKey> = { beginner: "ob.level.beginner", intermediate: "ob.level.intermediate", advanced: "ob.level.advanced" };
const EQUIPMENT_KEY: Record<Equipment, MessageKey> = { floor: "ob.equipment.floor", dumbbell: "ob.equipment.dumbbell", gym: "ob.equipment.gym" };
const INJURY_KEY: Record<InjuryZone, MessageKey> = { knee: "ob.injury.knee", wrist: "ob.injury.wrist", lowerBack: "ob.injury.lowerBack", shoulder: "ob.injury.shoulder" };
const LIFESTYLE_KEY: Record<Lifestyle, MessageKey> = { office: "ob.lifestyle.office", walking: "ob.lifestyle.walking", physical: "ob.lifestyle.physical", home: "ob.lifestyle.home" };
const SLEEP_KEY: Record<Sleep, MessageKey> = { lt5: "ob.sleep.lt5", "5-6": "ob.sleep.5-6", "7-8": "ob.sleep.7-8", gt8: "ob.sleep.gt8" };
const WATER_KEY: Record<Water, MessageKey> = { low: "ob.water.low", mid: "ob.water.mid", high: "ob.water.high" };
const AVOID_FOOD_KEY: Record<AvoidFood, MessageKey> = { dairy: "ob.avoid.dairy", gluten: "ob.avoid.gluten", eggs: "ob.avoid.eggs", fish: "ob.avoid.fish" };
const PACE_KEY: Record<Pace, MessageKey> = { steady: "ob.pace.steady", moderate: "ob.pace.moderate", fast: "ob.pace.fast" };
const EVENT_KEY: Record<Event, MessageKey> = { none: "ob.event.none", trip: "ob.event.trip", wedding: "ob.event.wedding", beach: "ob.event.beach", family: "ob.event.family", party: "ob.event.party", other: "ob.event.other" };
const EXTRA_GOAL_KEY: Record<ExtraGoal, MessageKey> = { clothes: "ob.extra.clothes", confidence: "ob.extra.confidence", healthier: "ob.extra.healthier", race: "ob.extra.race", other: "ob.extra.other" };

// Bảng hỏi 16 bước, lần đầu mở app. Kết quả lưu vào hồ sơ và đặt mục tiêu cho trang Tập.
export function OnboardingWizard() {
  const router = useRouter();
  const { t } = useLocale();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Onboarding>(DEFAULT_ONBOARDING);
  const [error, setError] = useState<string | null>(null);

  const canContinue =
    step === 0 ? data.name.trim().length > 0 : step === 3 ? hasBodyInfo(data) : step === 9 ? data.lifestyle !== undefined : step === 10 ? data.sleep !== undefined : step === 11 ? data.water !== undefined : step === 12 ? data.avoidFoods !== undefined : step === 13 ? data.pace !== undefined : step === 14 ? data.event !== undefined : step === 15 ? data.extraGoals !== undefined : true;

  // Tên đã đăng ký thì điền sẵn, người dùng vẫn sửa được
  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { name?: string } | null) => {
        if (d?.name) setData((cur) => (cur.name ? cur : { ...cur, name: d.name ?? "" }));
      })
      .catch(() => {});
  }, []);

  const [building, setBuilding] = useState(false);

  // Lưu xong thì hiện màn chờ ngắn, rồi mới sang trang chủ
  const finish = () => {
    if (!saveOnboarding(data)) {
      setError(t("ob.err.save"));
      return;
    }
    writeJSON(GOAL_KEY, data.goal);
    saveInjuries(data.injuries);
    // Hồ sơ dinh dưỡng chỉ có khi đã điền thông tin cơ thể; bảng hỏi cũ thì bỏ qua
    const nutrition = nutritionProfileFromOnboarding(data);
    if (nutrition) writeJSON(NUTRITION_PROFILE_KEY, nutrition);
    // Lộ trình 4 tuần được tạo ngay từ câu trả lời vừa nhập, thay thế lộ trình cũ (nếu có)
    const program = buildProgram(programInputFromOnboarding(data), newRoutineId(), localDateKey(new Date()));
    if (!saveProgram(program)) {
      setError(t("ob.err.program"));
      return;
    }
    setBuilding(true);
  };
  const goPlan = useCallback(() => router.push("/lo-trinh"), [router]);

  const next = () => (step === TOTAL_STEPS - 1 ? finish() : setStep((s) => s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  if (building) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-5 md:p-8">
        <PlanBuilding data={data} onDone={goPlan} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-5 md:p-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em] text-muted">
          <span>{t("ob.step", { n: step + 1, total: TOTAL_STEPS })}</span>
          {step > 0 && (
            <button type="button" onClick={back} className="normal-case tracking-normal text-muted hover:text-text">
              {t("ob.back")}
            </button>
          )}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }} />
        </div>
      </div>

      <Card className="flex flex-col gap-6">
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">{t("ob.name.title")}</h2>
            <label className="flex flex-col gap-2 text-sm">
              <span className="text-muted">{t("ob.name.hint")}</span>
              <input
                value={data.name}
                maxLength={NAME_MAX}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder={t("ob.name.placeholder")}
                autoComplete="given-name"
                className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-base text-text outline-none focus:border-accent"
              />
            </label>
          </div>
        )}
        {step === 1 && <DreamChoice value={data.goal} onChange={(goal) => setData({ ...data, goal })} />}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">{t("ob.weight.title")}</h2>
            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                aria-label={t("ob.weight.dec")}
                disabled={data.weightKg <= 20}
                onClick={() => setData({ ...data, weightKg: Math.max(20, Math.round((data.weightKg - 0.5) * 10) / 10) })}
                className="h-12 w-12 rounded-full border border-border text-2xl font-bold disabled:opacity-30"
              >
                −
              </button>
              <span className="min-w-28 text-center text-5xl font-black text-accent">
                {data.weightKg}
                <span className="ml-1 text-lg text-muted">kg</span>
              </span>
              <button
                type="button"
                aria-label={t("ob.weight.inc")}
                disabled={data.weightKg >= 300}
                onClick={() => setData({ ...data, weightKg: Math.min(300, Math.round((data.weightKg + 0.5) * 10) / 10) })}
                className="h-12 w-12 rounded-full border border-border text-2xl font-bold disabled:opacity-30"
              >
                +
              </button>
            </div>
            <p className="text-center text-sm text-muted">{t("ob.weight.hint")}</p>
          </div>
        )}
        {step === 3 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-xl font-black">{t("ob.body.title")}</h2>
            <div role="radiogroup" aria-label={t("ob.sex.label")} className="grid grid-cols-2 gap-2">
              {(["female", "male"] as Sex[]).map((sx) => (
                <ToggleChip key={sx} active={data.sex === sx} onClick={() => setData({ ...data, sex: sx })}>
                  {sx === "female" ? t("ob.sex.female") : t("ob.sex.male")}
                </ToggleChip>
              ))}
            </div>
            <label className="flex flex-col gap-2 text-sm">
              <span className="text-muted">{t("ob.age", { min: AGE_RANGE.min, max: AGE_RANGE.max })}</span>
              <input
                type="number"
                inputMode="numeric"
                min={AGE_RANGE.min}
                max={AGE_RANGE.max}
                value={data.age ?? ""}
                onChange={(e) => setData({ ...data, age: e.target.value === "" ? undefined : Number(e.target.value) })}
                className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-base text-text outline-none focus:border-accent"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              <span className="text-muted">{t("ob.height", { min: HEIGHT_RANGE.min, max: HEIGHT_RANGE.max })}</span>
              <input
                type="number"
                inputMode="numeric"
                min={HEIGHT_RANGE.min}
                max={HEIGHT_RANGE.max}
                value={data.heightCm ?? ""}
                onChange={(e) => setData({ ...data, heightCm: e.target.value === "" ? undefined : Number(e.target.value) })}
                className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-base text-text outline-none focus:border-accent"
              />
            </label>
            <p className="text-center text-sm text-muted">{t("ob.body.privacy")}</p>
          </div>
        )}
        {step === 4 && (
          <Choice<FitnessLevel>
            title={t("ob.level.title")}
            value={data.level}
            options={(Object.keys(LEVEL_KEY) as FitnessLevel[]).map((l) => ({ value: l, label: t(LEVEL_KEY[l]) }))}
            onChange={(level) => setData({ ...data, level })}
          />
        )}
        {step === 5 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">{t("ob.days.title")}</h2>
            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                aria-label={t("ob.days.dec")}
                disabled={data.daysPerWeek <= DAYS_RANGE.min}
                onClick={() => setData({ ...data, daysPerWeek: Math.max(DAYS_RANGE.min, data.daysPerWeek - 1) })}
                className="h-12 w-12 rounded-full border border-border text-2xl font-bold disabled:opacity-30"
              >
                −
              </button>
              <span className="min-w-20 text-center text-5xl font-black text-accent">{data.daysPerWeek}</span>
              <button
                type="button"
                aria-label={t("ob.days.inc")}
                disabled={data.daysPerWeek >= DAYS_RANGE.max}
                onClick={() => setData({ ...data, daysPerWeek: Math.min(DAYS_RANGE.max, data.daysPerWeek + 1) })}
                className="h-12 w-12 rounded-full border border-border text-2xl font-bold disabled:opacity-30"
              >
                +
              </button>
            </div>
            <p className="text-center text-sm text-muted">{t("ob.days.hint")}</p>
          </div>
        )}
        {step === 6 && (
          <Choice<string>
            title={t("ob.minutes.title")}
            value={String(data.minutesPerSession)}
            options={MINUTES_OPTIONS.map((m) => ({ value: String(m), label: t("today.minutes", { n: m }) }))}
            onChange={(v) => setData({ ...data, minutesPerSession: Number(v) })}
          />
        )}
        {step === 7 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">{t("ob.injury.title")}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {INJURY_ZONES.map((z) => {
                const on = data.injuries.includes(z);
                return (
                  <ToggleChip key={z} active={on} onClick={() => setData({ ...data, injuries: toggleZone(data.injuries, z) })}>
                    {t(INJURY_KEY[z])}
                  </ToggleChip>
                );
              })}
            </div>
            <ToggleChip active={data.injuries.length === 0} onClick={() => setData({ ...data, injuries: [] as InjuryZone[] })}>
              {t("ob.injury.none")}
            </ToggleChip>
          </div>
        )}
        {step === 8 && (
          <Choice<Equipment>
            title={t("ob.equipment.title")}
            value={data.equipment}
            options={(Object.keys(EQUIPMENT_KEY) as Equipment[]).map((e) => ({ value: e, label: t(EQUIPMENT_KEY[e]) }))}
            onChange={(equipment) => setData({ ...data, equipment })}
          />
        )}
        {step === 9 && (
          <Choice<Lifestyle>
            title={t("ob.lifestyle.title")}
            value={data.lifestyle ?? ("" as Lifestyle)}
            options={LIFESTYLE_OPTIONS.map((v) => ({ value: v, label: t(LIFESTYLE_KEY[v]) }))}
            onChange={(lifestyle) => setData({ ...data, lifestyle })}
          />
        )}
        {step === 10 && (
          <Choice<Sleep>
            title={t("ob.sleep.title")}
            value={data.sleep ?? ("" as Sleep)}
            options={SLEEP_OPTIONS.map((v) => ({ value: v, label: t(SLEEP_KEY[v]) }))}
            onChange={(sleep) => setData({ ...data, sleep })}
          />
        )}
        {step === 11 && (
          <Choice<Water>
            title={t("ob.water.title")}
            value={data.water ?? ("" as Water)}
            options={WATER_OPTIONS.map((v) => ({ value: v, label: t(WATER_KEY[v]) }))}
            onChange={(water) => setData({ ...data, water })}
          />
        )}
        {step === 12 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">{t("ob.avoid.title")}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {AVOID_FOOD_OPTIONS.map((f) => {
                const on = (data.avoidFoods ?? []).includes(f);
                return (
                  <ToggleChip
                    key={f}
                    active={on}
                    onClick={() => setData({ ...data, avoidFoods: on ? (data.avoidFoods ?? []).filter((x) => x !== f) : [...(data.avoidFoods ?? []), f] })}
                  >
                    {t(AVOID_FOOD_KEY[f])}
                  </ToggleChip>
                );
              })}
            </div>
            <ToggleChip active={data.avoidFoods !== undefined && data.avoidFoods.length === 0} onClick={() => setData({ ...data, avoidFoods: [] as AvoidFood[] })}>
              {t("ob.avoid.all")}
            </ToggleChip>
          </div>
        )}
        {step === 13 && (
          <Choice<Pace>
            title={t("ob.pace.title")}
            value={data.pace ?? ("" as Pace)}
            options={PACE_OPTIONS.map((v) => ({ value: v, label: t(PACE_KEY[v]) }))}
            onChange={(pace) => setData({ ...data, pace })}
          />
        )}
        {step === 14 && (
          <Choice<Event>
            title={t("ob.event.title")}
            value={data.event ?? ("" as Event)}
            options={EVENT_OPTIONS.map((v) => ({ value: v, label: t(EVENT_KEY[v]) }))}
            onChange={(event) => setData({ ...data, event })}
          />
        )}
        {step === 15 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">{t("ob.extra.title")}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {EXTRA_GOAL_OPTIONS.map((g) => {
                const on = (data.extraGoals ?? []).includes(g);
                return (
                  <ToggleChip
                    key={g}
                    active={on}
                    onClick={() => setData({ ...data, extraGoals: on ? (data.extraGoals ?? []).filter((x) => x !== g) : [...(data.extraGoals ?? []), g] })}
                  >
                    {t(EXTRA_GOAL_KEY[g])}
                  </ToggleChip>
                );
              })}
            </div>
            <ToggleChip active={data.extraGoals !== undefined && data.extraGoals.length === 0} onClick={() => setData({ ...data, extraGoals: [] as ExtraGoal[] })}>
              {t("ob.extra.none")}
            </ToggleChip>
          </div>
        )}
      </Card>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      <button
        type="button"
        onClick={next}
        disabled={!canContinue}
        className="rounded-full bg-accent px-5 py-4 text-base font-black text-accent-ink disabled:opacity-40"
      >
        {step === TOTAL_STEPS - 1 ? t("ob.finish") : t("ob.next")}
      </button>
      <p className="text-center text-xs text-muted">{t("ob.footer")}</p>
    </div>
  );
}

function Choice<T extends string>({
  title,
  value,
  options,
  onChange,
}: {
  title: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-black">{title}</h2>
      <div role="radiogroup" aria-label={title} className="grid gap-2">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                active ? "border-accent bg-accent/10" : "border-border hover:border-border"
              }`}
            >
              <span className="flex flex-col">
                <span className="font-bold">{o.label}</span>
                {o.hint && <span className="text-xs text-muted">{o.hint}</span>}
              </span>
              <span
                aria-hidden
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${active ? "border-accent bg-accent text-accent-ink" : "border-border"}`}
              >
                {active ? "✓" : ""}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ToggleChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-xl border px-4 py-3 text-left text-sm font-bold transition-colors ${
        active ? "border-accent bg-accent/10 text-accent" : "border-border text-muted hover:border-border hover:text-text"
      }`}
    >
      {children}
    </button>
  );
}

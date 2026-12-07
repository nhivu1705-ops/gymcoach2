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
  EQUIPMENT_LABEL,
  HEIGHT_RANGE,
  LEVEL_LABEL,
  MINUTES_OPTIONS,
  NAME_MAX,
  hasBodyInfo,
  saveOnboarding,
  type Equipment,
  type FitnessLevel,
  type Onboarding,
  type Sex,
} from "@/lib/onboarding/onboarding";
import { INJURY_LABEL, INJURY_ZONES, saveInjuries, toggleZone } from "@/lib/session/injury";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { writeJSON } from "@/lib/storage";
import { buildProgram, programInputFromOnboarding, saveProgram } from "@/lib/program/program";
import { newRoutineId } from "@/lib/routine/routine";
import { NUTRITION_PROFILE_KEY, nutritionProfileFromOnboarding } from "@/lib/onboarding/nutrition-profile";
import { localDateKey } from "@/lib/progress/history";
import { DreamChoice } from "./DreamChoice";
import { PlanBuilding } from "./PlanBuilding";

const GOAL_KEY = "gymcoach.goal.v1";
const TOTAL_STEPS = 16;

const LIFESTYLE_LABEL: Record<Lifestyle, string> = { office: "Làm việc văn phòng", walking: "Đi bộ mỗi ngày", physical: "Làm việc chân tay", home: "Chủ yếu ở nhà" };
const SLEEP_LABEL: Record<Sleep, string> = { lt5: "Dưới 5 tiếng", "5-6": "5–6 tiếng", "7-8": "7–8 tiếng", gt8: "Trên 8 tiếng" };
const WATER_LABEL: Record<Water, string> = { low: "Khoảng 2 ly", mid: "2 đến 6 ly", high: "Trên 6 ly" };
const AVOID_FOOD_LABEL: Record<AvoidFood, string> = { dairy: "Sữa", gluten: "Gluten", eggs: "Trứng", fish: "Cá" };
const PACE_LABEL: Record<Pace, string> = { steady: "Chậm mà chắc", moderate: "Vừa phải", fast: "Nhanh nhất có thể" };
const EVENT_LABEL: Record<Event, string> = { none: "Không có sự kiện", trip: "Chuyến đi", wedding: "Đám cưới", beach: "Đi biển", family: "Họp gia đình", party: "Tiệc tùng", other: "Khác" };
const EXTRA_GOAL_LABEL: Record<ExtraGoal, string> = { clothes: "Mặc vừa quần áo hơn", confidence: "Tự tin hơn", healthier: "Khoẻ mạnh hơn", race: "Chạy đua", other: "Khác" };

// Bảng hỏi 16 bước, lần đầu mở app. Kết quả lưu vào hồ sơ và đặt mục tiêu cho trang Tập.
export function OnboardingWizard() {
  const router = useRouter();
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
      setError("Không lưu được. Trình duyệt có thể đang chặn bộ nhớ, hãy thử lại.");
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
      setError("Không lưu được lộ trình. Trình duyệt có thể đang chặn bộ nhớ, hãy thử lại.");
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
          <span>Bước {step + 1} / {TOTAL_STEPS}</span>
          {step > 0 && (
            <button type="button" onClick={back} className="normal-case tracking-normal text-muted hover:text-text">
              ← Quay lại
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
            <h2 className="text-xl font-black">Bạn tên gì?</h2>
            <label className="flex flex-col gap-2 text-sm">
              <span className="text-muted">App sẽ chào bạn bằng tên này.</span>
              <input
                value={data.name}
                maxLength={NAME_MAX}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder="Ví dụ: Hanh"
                autoComplete="given-name"
                className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-base text-text outline-none focus:border-accent"
              />
            </label>
          </div>
        )}
        {step === 1 && <DreamChoice value={data.goal} onChange={(goal) => setData({ ...data, goal })} />}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">Cân nặng hiện tại của bạn?</h2>
            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                aria-label="Giảm cân nặng 0.5 kg"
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
                aria-label="Tăng cân nặng 0.5 kg"
                disabled={data.weightKg >= 300}
                onClick={() => setData({ ...data, weightKg: Math.min(300, Math.round((data.weightKg + 0.5) * 10) / 10) })}
                className="h-12 w-12 rounded-full border border-border text-2xl font-bold disabled:opacity-30"
              >
                +
              </button>
            </div>
            <p className="text-center text-sm text-muted">Dùng để tính lượng nước và mục tiêu calo.</p>
          </div>
        )}
        {step === 3 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-xl font-black">Thông tin cơ thể để tính calo</h2>
            <div role="radiogroup" aria-label="Giới tính" className="grid grid-cols-2 gap-2">
              {(["female", "male"] as Sex[]).map((sx) => (
                <ToggleChip key={sx} active={data.sex === sx} onClick={() => setData({ ...data, sex: sx })}>
                  {sx === "female" ? "Nữ" : "Nam"}
                </ToggleChip>
              ))}
            </div>
            <label className="flex flex-col gap-2 text-sm">
              <span className="text-muted">Tuổi ({AGE_RANGE.min}–{AGE_RANGE.max})</span>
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
              <span className="text-muted">Chiều cao, cm ({HEIGHT_RANGE.min}–{HEIGHT_RANGE.max})</span>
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
            <p className="text-center text-sm text-muted">Chỉ dùng để tính nhu cầu calo, không chia sẻ ra ngoài.</p>
          </div>
        )}
        {step === 4 && (
          <Choice<FitnessLevel>
            title="Bạn đã tập được bao lâu?"
            value={data.level}
            options={(Object.keys(LEVEL_LABEL) as FitnessLevel[]).map((l) => ({ value: l, label: LEVEL_LABEL[l] }))}
            onChange={(level) => setData({ ...data, level })}
          />
        )}
        {step === 5 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">Một tuần bạn muốn tập mấy buổi?</h2>
            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                aria-label="Giảm số buổi"
                disabled={data.daysPerWeek <= DAYS_RANGE.min}
                onClick={() => setData({ ...data, daysPerWeek: Math.max(DAYS_RANGE.min, data.daysPerWeek - 1) })}
                className="h-12 w-12 rounded-full border border-border text-2xl font-bold disabled:opacity-30"
              >
                −
              </button>
              <span className="min-w-20 text-center text-5xl font-black text-accent">{data.daysPerWeek}</span>
              <button
                type="button"
                aria-label="Tăng số buổi"
                disabled={data.daysPerWeek >= DAYS_RANGE.max}
                onClick={() => setData({ ...data, daysPerWeek: Math.min(DAYS_RANGE.max, data.daysPerWeek + 1) })}
                className="h-12 w-12 rounded-full border border-border text-2xl font-bold disabled:opacity-30"
              >
                +
              </button>
            </div>
            <p className="text-center text-sm text-muted">buổi mỗi tuần. Người mới nên bắt đầu từ 3 buổi.</p>
          </div>
        )}
        {step === 6 && (
          <Choice<string>
            title="Mỗi buổi bạn rảnh khoảng bao lâu?"
            value={String(data.minutesPerSession)}
            options={MINUTES_OPTIONS.map((m) => ({ value: String(m), label: `${m} phút` }))}
            onChange={(v) => setData({ ...data, minutesPerSession: Number(v) })}
          />
        )}
        {step === 7 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">Có vùng nào đang đau hoặc cần chú ý không?</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {INJURY_ZONES.map((z) => {
                const on = data.injuries.includes(z);
                return (
                  <ToggleChip key={z} active={on} onClick={() => setData({ ...data, injuries: toggleZone(data.injuries, z) })}>
                    {INJURY_LABEL[z]}
                  </ToggleChip>
                );
              })}
            </div>
            <ToggleChip active={data.injuries.length === 0} onClick={() => setData({ ...data, injuries: [] as InjuryZone[] })}>
              Không có vùng nào
            </ToggleChip>
          </div>
        )}
        {step === 8 && (
          <Choice<Equipment>
            title="Bạn tập ở đâu?"
            value={data.equipment}
            options={(Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((e) => ({ value: e, label: EQUIPMENT_LABEL[e] }))}
            onChange={(equipment) => setData({ ...data, equipment })}
          />
        )}
        {step === 9 && (
          <Choice<Lifestyle>
            title="Một ngày của bạn thường thế nào?"
            value={data.lifestyle ?? ("" as Lifestyle)}
            options={LIFESTYLE_OPTIONS.map((v) => ({ value: v, label: LIFESTYLE_LABEL[v] }))}
            onChange={(lifestyle) => setData({ ...data, lifestyle })}
          />
        )}
        {step === 10 && (
          <Choice<Sleep>
            title="Bạn ngủ bao lâu mỗi đêm?"
            value={data.sleep ?? ("" as Sleep)}
            options={SLEEP_OPTIONS.map((v) => ({ value: v, label: SLEEP_LABEL[v] }))}
            onChange={(sleep) => setData({ ...data, sleep })}
          />
        )}
        {step === 11 && (
          <Choice<Water>
            title="Mỗi ngày bạn uống khoảng bao nhiêu ly nước?"
            value={data.water ?? ("" as Water)}
            options={WATER_OPTIONS.map((v) => ({ value: v, label: WATER_LABEL[v] }))}
            onChange={(water) => setData({ ...data, water })}
          />
        )}
        {step === 12 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">Bạn muốn tránh món nào?</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {AVOID_FOOD_OPTIONS.map((f) => {
                const on = (data.avoidFoods ?? []).includes(f);
                return (
                  <ToggleChip
                    key={f}
                    active={on}
                    onClick={() => setData({ ...data, avoidFoods: on ? (data.avoidFoods ?? []).filter((x) => x !== f) : [...(data.avoidFoods ?? []), f] })}
                  >
                    {AVOID_FOOD_LABEL[f]}
                  </ToggleChip>
                );
              })}
            </div>
            <ToggleChip active={data.avoidFoods !== undefined && data.avoidFoods.length === 0} onClick={() => setData({ ...data, avoidFoods: [] as AvoidFood[] })}>
              Ăn được tất cả
            </ToggleChip>
          </div>
        )}
        {step === 13 && (
          <Choice<Pace>
            title="Bạn muốn đạt mục tiêu nhanh cỡ nào?"
            value={data.pace ?? ("" as Pace)}
            options={PACE_OPTIONS.map((v) => ({ value: v, label: PACE_LABEL[v] }))}
            onChange={(pace) => setData({ ...data, pace })}
          />
        )}
        {step === 14 && (
          <Choice<Event>
            title="Bạn có sự kiện nào cần chuẩn bị không?"
            value={data.event ?? ("" as Event)}
            options={EVENT_OPTIONS.map((v) => ({ value: v, label: EVENT_LABEL[v] }))}
            onChange={(event) => setData({ ...data, event })}
          />
        )}
        {step === 15 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black">Ngoài mục tiêu chính, bạn còn muốn gì?</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {EXTRA_GOAL_OPTIONS.map((g) => {
                const on = (data.extraGoals ?? []).includes(g);
                return (
                  <ToggleChip
                    key={g}
                    active={on}
                    onClick={() => setData({ ...data, extraGoals: on ? (data.extraGoals ?? []).filter((x) => x !== g) : [...(data.extraGoals ?? []), g] })}
                  >
                    {EXTRA_GOAL_LABEL[g]}
                  </ToggleChip>
                );
              })}
            </div>
            <ToggleChip active={data.extraGoals !== undefined && data.extraGoals.length === 0} onClick={() => setData({ ...data, extraGoals: [] as ExtraGoal[] })}>
              Không có thêm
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
        {step === TOTAL_STEPS - 1 ? "Hoàn tất" : "Tiếp tục"}
      </button>
      <p className="text-center text-xs text-muted">Bạn có thể làm lại bảng hỏi này bất cứ lúc nào từ trang Tổng quan.</p>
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

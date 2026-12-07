"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { NUTRITION_PROFILE_KEY } from "@/lib/onboarding/nutrition-profile";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { computeTargets, FREQUENCY_LABEL, GOAL_RULES, type Goal, type Profile, type Sex, type TrainingFrequency } from "@/lib/nutrition/tdee";
import { DISHES, dishIdsOf, generateDay, MAX_SCALE, MIN_SCALE, mulberry32, SLOT_ORDER, suggestedScale, type DayPlan, type PlannedMeal, type Slot } from "@/lib/nutrition/meal-plan";
import {
  EATEN_KEY,
  eatenProgress,
  type EatenDay,
  favoriteFrom,
  FAVORITES_KEY,
  type FavoritePlan,
  isFavoriteList,
  planFromFavorite,
  rerollSlot,
  setSlotDish,
  setSlotScale,
} from "@/lib/nutrition/plan-tools";
import { localDateKey } from "@/lib/progress/history";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { FoodScanner } from "./FoodScanner";
import { FoodLogList } from "./FoodLogList";
import { WaterTracker } from "./WaterTracker";
import { GroceryCard } from "./GroceryCard";
import { entriesOn, FOOD_LOG_KEY, type FoodLogEntry, isFoodLog, removeEntry, totalOf } from "@/lib/nutrition/food-log";

const PROFILE_KEY = NUTRITION_PROFILE_KEY;
const DEFAULT_PROFILE: Profile = { sex: "male", age: 25, heightCm: 170, weightKg: 65, frequency: "3-4", goal: "maintain" };
const EMPTY_FAVS: FavoritePlan[] = [];
const EMPTY_LOG: FoodLogEntry[] = [];

// Nhãn hiển thị lấy từ bảng dịch; các thông báo lỗi từ lib/ được ánh xạ theo nội dung gốc
const GOAL_KEY: Record<Goal, MessageKey> = { fatloss: "nutrition.goal.fatloss", maintain: "nutrition.goal.maintain", muscle: "nutrition.goal.muscle" };
const FREQ_KEY: Record<TrainingFrequency, MessageKey> = { none: "nutrition.freq.none", "1-2": "nutrition.freq.1-2", "3-4": "nutrition.freq.3-4", "5+": "nutrition.freq.5+" };
const SLOT_KEY: Record<Slot, MessageKey> = { breakfast: "nutrition.slot.breakfast", lunch: "nutrition.slot.lunch", snack: "nutrition.slot.snack", dinner: "nutrition.slot.dinner" };
const ERR_KEY: Record<string, MessageKey> = {
  "Chọn giới tính.": "nutrition.err.sex",
  "Tuổi phải từ 14 đến 90.": "nutrition.err.age",
  "Chiều cao phải từ 120 đến 230 cm.": "nutrition.err.height",
  "Cân nặng phải từ 30 đến 250 kg.": "nutrition.err.weight",
  "Chọn tần suất tập.": "nutrition.err.frequency",
  "Chọn mục tiêu.": "nutrition.err.goal",
};
/** Lệch calo quá mức này thì cảnh báo người dùng. */
const KCAL_WARN_RATIO = 0.05;

const isProfile = (v: unknown): v is Profile => {
  if (typeof v !== "object" || v === null) return false;
  const p = v as Record<string, unknown>;
  return (
    (p.sex === "male" || p.sex === "female") &&
    typeof p.age === "number" &&
    typeof p.heightCm === "number" &&
    typeof p.weightKg === "number" &&
    typeof p.frequency === "string" &&
    typeof p.goal === "string"
  );
};
const isEatenDay = (v: unknown): v is EatenDay | null => {
  if (v === null) return true;
  if (typeof v !== "object") return false;
  const e = v as Record<string, unknown>;
  return typeof e.date === "string" && Array.isArray(e.slots) && e.slots.every((s) => SLOT_ORDER.includes(s as Slot));
};

// Ngày hôm nay chỉ tính trong trình duyệt, lúc prerender trả về null
const subscribeNoop = () => () => {};
const todayClient = () => localDateKey(new Date());
const todayServer = () => null;

type Reroll = { slot: Slot; seed: number };
/** Chỉnh tay của người dùng cho một bữa: món (nếu đổi) và khẩu phần. */
interface ManualEdit {
  dishId?: string;
  scale?: number;
}

const randomSeed = () => Math.floor(Math.random() * 2_000_000_000) + 1;
/** Số có dấu để hiển thị độ lệch, ví dụ +12 hoặc -3. */
const signed = (n: number) => `${n > 0 ? "+" : ""}${Math.round(n)}`;

export function NutritionApp() {
  const { t, locale } = useLocale();
  const [profile, setProfile] = useStoredValue<Profile>(PROFILE_KEY, isProfile, DEFAULT_PROFILE);
  const [favorites, setFavorites] = useStoredValue<FavoritePlan[]>(FAVORITES_KEY, isFavoriteList, EMPTY_FAVS);
  const [eaten, setEaten] = useStoredValue<EatenDay | null>(EATEN_KEY, isEatenDay, null);
  const todayKey = useSyncExternalStore(subscribeNoop, todayClient, todayServer);
  const [seed, setSeed] = useState(1);
  const [avoid, setAvoid] = useState<string[]>([]);
  const [rerolls, setRerolls] = useState<Reroll[]>([]);
  const [activeFav, setActiveFav] = useState<FavoritePlan | null>(null);
  const [manual, setManual] = useState<Partial<Record<Slot, ManualEdit>>>({});
  const [foodLog, setFoodLog] = useStoredValue<FoodLogEntry[]>(FOOD_LOG_KEY, isFoodLog, EMPTY_LOG);

  const result = useMemo(() => computeTargets(profile), [profile]);
  const plan: DayPlan | null = useMemo(() => {
    if (!result.ok) return null;
    const start = activeFav ? planFromFavorite(activeFav, result.targets.kcal) : generateDay(result.targets.kcal, mulberry32(seed), avoid, { protein: result.targets.protein, fat: result.targets.fat });
    const rerolled = rerolls.reduce((p, r) => rerollSlot(p, r.slot, r.seed), start);
    // Chỉnh tay áp sau cùng, để không bị ghi đè khi đổi các bữa khác
    return SLOT_ORDER.reduce((p, slot) => {
      const e = manual[slot];
      if (!e) return p;
      if (e.dishId) return setSlotDish(p, slot, e.dishId, e.scale);
      return e.scale !== undefined ? setSlotScale(p, slot, e.scale) : p;
    }, rerolled);
  }, [result, seed, avoid, rerolls, activeFav, manual]);

  const update = (patch: Partial<Profile>) => setProfile({ ...profile, ...patch });

  const rerollAll = () => {
    if (plan) setAvoid(dishIdsOf(plan));
    setSeed(randomSeed());
    setRerolls([]);
    setActiveFav(null);
    setManual({});
  };
  const rerollOne = (slot: Slot) => {
    setRerolls([...rerolls, { slot, seed: randomSeed() }]);
    setManual((cur) => omitSlot(cur, slot));
  };
  const pickDish = (slot: Slot, dishId: string) => {
    if (!result.ok) return;
    const dish = DISHES.find((d) => d.id === dishId);
    if (!dish) return;
    setManual({ ...manual, [slot]: { dishId, scale: suggestedScale(dish, slot, result.targets.kcal) } });
  };
  const changeScale = (slot: Slot, current: PlannedMeal, delta: number) => {
    const scale = Math.round(Math.min(MAX_SCALE, Math.max(MIN_SCALE, current.scale + delta)) * 10) / 10;
    setManual({ ...manual, [slot]: { dishId: current.dishId, scale } });
  };
  const resetSlot = (slot: Slot) => setManual((cur) => omitSlot(cur, slot));

  const eatenSlots: Slot[] = todayKey && eaten && eaten.date === todayKey ? eaten.slots : [];
  // Món chụp ảnh trong ngày, cộng vào tổng đã ăn cùng các bữa đã tick
  const logToday = todayKey ? entriesOn(foodLog, todayKey) : [];
  const loggedTotal = totalOf(logToday);
  const eatenMeals = plan ? plan.meals.filter((m) => eatenSlots.includes(m.slot)) : [];
  const consumed = {
    kcal: eatenMeals.reduce((s, m) => s + m.kcal, 0) + loggedTotal.kcal,
    protein: eatenMeals.reduce((s, m) => s + m.protein, 0) + loggedTotal.protein,
    carbs: eatenMeals.reduce((s, m) => s + m.carbs, 0) + loggedTotal.carbs,
    fat: eatenMeals.reduce((s, m) => s + m.fat, 0) + loggedTotal.fat,
  };
  const toggleEaten = (slot: Slot) => {
    if (!todayKey) return;
    const next = eatenSlots.includes(slot) ? eatenSlots.filter((s) => s !== slot) : [...eatenSlots, slot];
    setEaten({ date: todayKey, slots: next });
  };

  const saveFavorite = () => {
    if (!plan) return;
    const id = globalThis.crypto?.randomUUID?.() ?? `f${Date.now()}`;
    setFavorites([...favorites, favoriteFrom(plan, t("nutrition.favoriteName", { date: todayKey ?? "" }).trim(), id)]);
  };

  // Độ lệch của thực đơn so với mục tiêu ngày, để người dùng biết cần đổi gì
  const delta = plan && result.ok
    ? {
        kcal: plan.kcal - result.targets.kcal,
        protein: plan.protein - result.targets.protein,
        fat: plan.fat - result.targets.fat,
        kcalOff: Math.abs(plan.kcal - result.targets.kcal) / result.targets.kcal > KCAL_WARN_RATIO,
      }
    : null;

  return (
    <>
      <PageHeader
        eyebrow={t("nutrition.eyebrow")}
        title={t("nutrition.title")}
        description={t("nutrition.description")}
      />
      <div className="p-5 pb-0 md:p-8 md:pb-0">
        {/* Ảnh minh họa do công cụ tạo, không phải ảnh món thật; không mang thông tin dinh dưỡng */}
        <Image
          src="/images/meal-plan.jpg"
          alt={t("nutrition.photoAlt")}
          width={1600}
          height={900}
          sizes="(min-width: 1024px) 900px, 100vw"
          className="mb-5 aspect-video w-full rounded-3xl border border-border object-cover"
        />
        <FoodScanner date={todayKey ?? ""} onAdd={(entry) => setFoodLog([...foodLog, entry])} />
      </div>
      <div className="grid gap-5 p-5 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section className="flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <h2 className="font-bold">{t("nutrition.details")}</h2>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm text-muted">{t("nutrition.sex")}</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["male", "female"] as Sex[]).map((s) => (
                  <Choice key={s} active={profile.sex === s} onClick={() => update({ sex: s })}>
                    {s === "male" ? t("nutrition.sex.male") : t("nutrition.sex.female")}
                  </Choice>
                ))}
              </div>
            </fieldset>
            <div className="grid grid-cols-3 gap-2">
              <NumberField label={t("nutrition.age")} value={profile.age} onChange={(v) => update({ age: v })} />
              <NumberField label={t("nutrition.height")} value={profile.heightCm} onChange={(v) => update({ heightCm: v })} />
              <NumberField label={t("nutrition.weight")} value={profile.weightKg} onChange={(v) => update({ weightKg: v })} />
            </div>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-muted">{t("nutrition.frequency")}</span>
              <select value={profile.frequency} onChange={(e) => update({ frequency: e.target.value as TrainingFrequency })} className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text">
                {(Object.keys(FREQUENCY_LABEL) as TrainingFrequency[]).map((f) => (
                  <option key={f} value={f}>
                    {t(FREQ_KEY[f])}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm text-muted">{t("nutrition.goal")}</legend>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(GOAL_RULES) as Goal[]).map((g) => (
                  <Choice key={g} active={profile.goal === g} onClick={() => update({ goal: g })}>
                    {t(GOAL_KEY[g])}
                  </Choice>
                ))}
              </div>
            </fieldset>
            {!result.ok && (
              <ul role="alert" className="flex flex-col gap-1 rounded-xl border border-danger/60 px-3 py-2 text-sm text-danger">
                {result.errors.map((e) => (
                  <li key={e}>{ERR_KEY[e] ? t(ERR_KEY[e]) : e}</li>
                ))}
              </ul>
            )}
          </Card>

          {result.ok && (
            <Card className="flex flex-col gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("nutrition.targetLabel")}</div>
                <div className="mt-1 text-5xl font-black tabular-nums">
                  {result.targets.kcal}
                  <span className="text-lg text-muted"> kcal</span>
                </div>
                <div className="mt-1 text-xs text-muted">
                  {t("nutrition.bmrLine", { bmr: result.targets.bmr, tdee: result.targets.tdee, goal: t(GOAL_KEY[profile.goal]) })}
                </div>
              </div>
              <MacroBar label={t("nutrition.macro.protein")} grams={result.targets.protein} share={result.targets.shares.protein} color="bg-accent" />
              <MacroBar label={t("nutrition.macro.carb")} grams={result.targets.carbs} share={result.targets.shares.carbs} color="bg-sky-400" />
              <MacroBar label={t("nutrition.macro.fat")} grams={result.targets.fat} share={result.targets.shares.fat} color="bg-amber-400" />
            </Card>
          )}

          {favorites.length > 0 && (
            <Card className="flex flex-col gap-3">
              <div className="font-bold">{t("nutrition.favorites")}</div>
              <ul className="flex flex-col gap-2">
                {favorites.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-2 rounded-xl border border-border p-3">
                    <span className="text-sm font-semibold">{f.name}</span>
                    <span className="flex gap-2">
                      <button type="button" onClick={() => { setActiveFav(f); setRerolls([]); }} className="rounded-lg border border-accent px-3 py-1.5 text-xs font-bold text-accent">
                        {t("nutrition.useAgain")}
                      </button>
                      <button type="button" onClick={() => setFavorites(favorites.filter((x) => x.id !== f.id))} className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted">
                        {t("nutrition.delete")}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <GroceryCard kcal={result.ok ? result.targets.kcal : null} goals={result.ok ? { protein: result.targets.protein, fat: result.targets.fat } : undefined} />
          <WaterTracker weightKg={profile.weightKg} todayKey={todayKey} />
          {plan && result.ok ? (
            <>
              <Card className="flex items-center gap-5">
                <ProgressRing value={consumed.kcal} max={result.targets.kcal} size={124} stroke={11}>
                  <span className="text-2xl font-black tabular-nums">{consumed.kcal}</span>
                  <span className="text-[10px] text-muted">/ {result.targets.kcal} kcal</span>
                </ProgressRing>
                <div className="flex flex-col gap-1">
                  <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("nutrition.eatenToday")}</div>
                  <div className="text-sm font-semibold">
                    {t("nutrition.mealsCount", { done: eatenProgress(plan.meals, eatenSlots).doneCount, total: plan.meals.length })}
                  </div>
                  <div className="text-xs text-muted">{t("nutrition.remaining", { n: Math.max(0, result.targets.kcal - consumed.kcal) })}</div>
                </div>
              </Card>

              <Card className="flex flex-col gap-3">
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("nutrition.macrosEaten")}</div>
                {(["protein", "carbs", "fat"] as const).map((k) => {
                  const label = t(k === "protein" ? "nutrition.macro.protein" : k === "carbs" ? "nutrition.macro.carb" : "nutrition.macro.fat");
                  const target = k === "protein" ? result.targets.protein : k === "carbs" ? result.targets.carbs : result.targets.fat;
                  const value = consumed[k];
                  const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
                  const color = k === "protein" ? "bg-accent" : k === "carbs" ? "bg-sky-400" : "bg-amber-400";
                  return (
                    <div key={k} className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-sm">
                        <span>{label}</span>
                        <span className="tabular-nums text-muted">
                          {value} / {target} g
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </Card>

              <FoodLogList
                entries={logToday}
                onRemove={(id) => setFoodLog(removeEntry(foodLog, id))}
              />

              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-bold">{t("nutrition.suggestedToday")}</h2>
                  <p className="text-sm text-muted">
                    {t("nutrition.totalLine", { kcal: plan.kcal, p: plan.protein, c: plan.carbs, f: plan.fat })}
                  </p>
                  {delta && (
                    <p className={`text-xs ${delta.kcalOff ? "font-bold text-danger" : "text-muted"}`}>
                      {t("nutrition.delta", { kcal: signed(delta.kcal), p: signed(delta.protein), f: signed(delta.fat) })}
                      {delta.kcalOff && <> · {t("nutrition.deltaWarn")}</>}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={saveFavorite} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-bold hover:border-accent">
                    {t("nutrition.saveFavorite")}
                  </button>
                  <button type="button" onClick={rerollAll} className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-bold hover:border-accent">
                    {t("nutrition.newMenu")}
                  </button>
                </div>
              </div>

              {plan.meals.map((m) => {
                const done = eatenSlots.includes(m.slot);
                return (
                  <Card key={m.slot} className={`flex flex-col gap-3 transition-colors ${done ? "border-accent/40 bg-accent/5" : ""}`}>
                    <div className="flex items-baseline justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-muted">{t(SLOT_KEY[m.slot])}</div>
                        <div className="font-bold">{locale === "en" ? m.dishNameEn : m.dishName}</div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="font-black tabular-nums">{m.kcal} kcal</div>
                        <div className="text-xs text-muted">P {m.protein} · C {m.carbs} · F {m.fat}</div>
                      </div>
                    </div>
                    <ul className="flex flex-col gap-1 text-sm">
                      {m.ingredients.map((i) => (
                        <li key={i.foodId} className="flex justify-between gap-3 border-b border-border/60 pb-1 last:border-0">
                          <span>{locale === "en" ? i.nameEn : i.name}</span>
                          <span className="tabular-nums text-muted">{i.grams} g · {Math.round(i.kcal)} kcal</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-muted">{locale === "en" ? m.howEn : m.how}</p>
                    <details className="rounded-xl border border-border px-3 py-2 text-sm">
                      <summary className="cursor-pointer font-bold">{t("nutrition.manual")}</summary>
                      <div className="mt-3 flex flex-col gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="text-xs text-muted">{t("nutrition.dish")}</span>
                          <select
                            value={m.dishId}
                            onChange={(e) => pickDish(m.slot, e.target.value)}
                            className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text"
                          >
                            {DISHES.filter((d) => d.slot === m.slot).map((d) => (
                              <option key={d.id} value={d.id}>{locale === "en" ? (d.nameEn ?? d.name) : d.name}</option>
                            ))}
                          </select>
                        </label>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-muted">{t("nutrition.portion")}</span>
                          <div className="flex items-center gap-3">
                            <button type="button" aria-label={t("nutrition.portionDown")} disabled={m.scale <= MIN_SCALE} onClick={() => changeScale(m.slot, m, -0.1)} className="h-9 w-9 rounded-full border border-border font-bold disabled:opacity-30">−</button>
                            <span className="min-w-14 text-center font-black tabular-nums">×{m.scale.toFixed(1)}</span>
                            <button type="button" aria-label={t("nutrition.portionUp")} disabled={m.scale >= MAX_SCALE} onClick={() => changeScale(m.slot, m, 0.1)} className="h-9 w-9 rounded-full border border-border font-bold disabled:opacity-30">+</button>
                          </div>
                        </div>
                        {manual[m.slot] && (
                          <button type="button" onClick={() => resetSlot(m.slot)} className="self-start text-xs font-bold text-accent hover:underline">
                            {t("nutrition.resetSlot")}
                          </button>
                        )}
                      </div>
                    </details>
                    <div className="flex gap-2">
                      <button type="button" aria-pressed={done} onClick={() => toggleEaten(m.slot)} disabled={!todayKey} className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-bold disabled:opacity-40 ${done ? "border-accent bg-accent text-accent-ink" : "border-border"}`}>
                        {done ? t("nutrition.eatenDone") : t("nutrition.markEaten")}
                      </button>
                      <button type="button" onClick={() => rerollOne(m.slot)} className="rounded-xl border border-border px-3 py-2.5 text-sm font-bold hover:border-accent">
                        {t("nutrition.swapMeal")}
                      </button>
                    </div>
                  </Card>
                );
              })}
              <p className="text-xs text-muted">{t("nutrition.disclaimer")}</p>
            </>
          ) : (
            <Card className="text-sm text-muted">{t("nutrition.needInput")}</Card>
          )}
        </section>
      </div>
    </>
  );
}

function omitSlot(cur: Partial<Record<Slot, ManualEdit>>, slot: Slot): Partial<Record<Slot, ManualEdit>> {
  const next = { ...cur };
  delete next[slot];
  return next;
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={`rounded-xl border px-2 py-2.5 text-sm font-bold transition-colors ${active ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2 text-text hover:border-accent"}`}>
      {children}
    </button>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-muted">{label}</span>
      <input type="number" inputMode="decimal" value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))} className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text tabular-nums" />
    </label>
  );
}

function MacroBar({ label, grams, share, color }: { label: string; grams: number; share: number; color: string }) {
  const pct = Math.round(share * 100);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-muted">{grams} g · {pct}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-surface-2" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

"use client";

import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { useStoredValue } from "@/hooks/useStoredValue";
import { addWater, WATER_KEY, WATER_STEP_ML, waterTargetMl, waterToday, isWaterDay, type WaterDay } from "@/lib/nutrition/water";

const isWaterOrNull = (v: unknown): v is WaterDay | null => v === null || isWaterDay(v);

export function WaterTracker({ weightKg, todayKey }: { weightKg: number; todayKey: string | null }) {
  const { t } = useLocale();
  const [day, setDay] = useStoredValue<WaterDay | null>(WATER_KEY, isWaterOrNull, null);
  const target = waterTargetMl(weightKg);
  // Lúc build chưa biết hôm nay, nên hiển thị 0 cho tới khi trình duyệt có ngày
  const drank = todayKey ? waterToday(day, todayKey) : 0;
  const pct = target > 0 ? Math.min(100, Math.round((drank / target) * 100)) : 0;
  const change = (delta: number) => {
    if (!todayKey) return;
    setDay(addWater(day, todayKey, delta));
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("water.title")}</div>
          <p className="mt-1 text-sm text-muted">{t("water.target", { target, kg: weightKg })}</p>
        </div>
        <div className="text-right">
          <div className="whitespace-nowrap text-2xl font-black">{(drank / 1000).toFixed(2)} L</div>
          <div className="text-xs text-muted">{pct}%</div>
        </div>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={drank} aria-label={t("water.aria")}>
        <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => change(-WATER_STEP_ML)} disabled={!todayKey || drank === 0} className="rounded-xl border border-border bg-surface-2 py-3 text-sm font-bold disabled:opacity-40">
          −{WATER_STEP_ML} ml
        </button>
        <button type="button" onClick={() => change(WATER_STEP_ML)} disabled={!todayKey} className="rounded-full bg-accent py-3 text-sm font-black text-accent-ink disabled:opacity-40">
          +{WATER_STEP_ML} ml
        </button>
      </div>
    </Card>
  );
}

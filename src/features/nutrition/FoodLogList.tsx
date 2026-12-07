"use client";

import type { FoodLogEntry } from "@/lib/nutrition/food-log";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";

// Danh sách món đã chụp trong ngày, có thể xoá nếu thêm nhầm
export function FoodLogList({ entries, onRemove }: { entries: FoodLogEntry[]; onRemove: (id: string) => void }) {
  const { t } = useLocale();
  if (entries.length === 0) return null;
  return (
    <Card className="flex flex-col gap-3">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("log.title")}</div>
      <ul className="flex flex-col gap-3">
        {entries.map((e) => (
          <li key={e.id} className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={e.thumb} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold">{e.dishName}</div>
              <div className="text-xs text-muted tabular-nums">
                {e.total.kcal} kcal · P {e.total.protein} · C {e.total.carbs} · F {e.total.fat}
                {e.factor !== 1 ? ` · ${e.factor}x` : ""}
              </div>
            </div>
            <button type="button" onClick={() => onRemove(e.id)} className="rounded-lg border border-danger/50 px-2.5 py-1.5 text-xs text-danger">
              {t("nutrition.delete")}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

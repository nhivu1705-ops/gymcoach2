"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { groceryList, weekPlans, type GroceryItem } from "@/lib/nutrition/grocery";
import type { MacroGoals } from "@/lib/nutrition/meal-plan";

// Gom nguyên liệu từ thực đơn 3 hoặc 7 ngày. Danh sách chỉ giữ trên màn hình, không lưu.
export function GroceryCard({ kcal, goals }: { kcal: number | null; goals?: MacroGoals }) {
  const { t, locale } = useLocale();
  const [days, setDays] = useState<3 | 7>(3);
  const [items, setItems] = useState<GroceryItem[] | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const make = () => {
    if (kcal === null) return;
    setItems(groceryList(weekPlans(kcal, days, 1, goals)));
    setChecked(new Set());
  };
  const toggle = (id: string) =>
    setChecked((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("grocery.title")}</div>
        <p className="mt-1 text-sm text-muted">{t("grocery.desc")}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {([3, 7] as const).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={days === d}
            onClick={() => setDays(d)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              days === d ? "border-text bg-text text-bg" : "border-white/10 text-muted hover:text-text"
            }`}
          >
            {t("grocery.days", { n: d })}
          </button>
        ))}
        <button
          type="button"
          onClick={make}
          disabled={kcal === null}
          className="ml-auto rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40"
        >
          {t("grocery.make")}
        </button>
      </div>
      {kcal === null && <p className="text-sm text-muted">{t("grocery.needKcal")}</p>}

      {items && (
        <ul className="flex flex-col divide-y divide-white/[0.06]">
          {items.map((it) => {
            const done = checked.has(it.foodId);
            return (
              <li key={it.foodId}>
                <label className="flex cursor-pointer items-center gap-3 py-2.5">
                  <input type="checkbox" checked={done} onChange={() => toggle(it.foodId)} className="h-4 w-4 accent-[var(--color-accent)]" />
                  <span className={`flex-1 text-sm ${done ? "text-muted line-through" : ""}`}>{locale === "en" ? it.nameEn : it.name}</span>
                  <span className={`text-sm font-bold ${done ? "text-muted" : "text-text"}`}>{locale === "en" ? it.amountEn : it.amount}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

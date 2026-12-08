"use client";

import { useState, type FormEvent } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { addManualItem, groceryList, removeManualItem, weekPlans, type GroceryItem, type ManualGroceryItem } from "@/lib/nutrition/grocery";
import type { MacroGoals } from "@/lib/nutrition/meal-plan";
import { DishRecipeCard } from "./DishRecipeCard";

// Gom nguyên liệu từ thực đơn 3 hoặc 7 ngày. Danh sách chỉ giữ trên màn hình, không lưu.
export function GroceryCard({ kcal, goals }: { kcal: number | null; goals?: MacroGoals }) {
  const { t, locale } = useLocale();
  const [days, setDays] = useState<3 | 7>(3);
  const [items, setItems] = useState<GroceryItem[] | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [manual, setManual] = useState<ManualGroceryItem[]>([]);
  const [manualName, setManualName] = useState("");
  const [manualAmount, setManualAmount] = useState("");

  const make = () => {
    if (kcal === null) return;
    setItems(groceryList(weekPlans(kcal, days, 1, goals)));
    setChecked(new Set());
  };
  const addManual = (e: FormEvent) => {
    e.preventDefault();
    const next = addManualItem(manual, manualName, manualAmount, `m${Date.now()}`);
    if (next.length === manual.length) return;
    setManual(next);
    setManualName("");
    setManualAmount("");
  };
  // Nguyên liệu từ ước lượng AI được thêm như mục tự nhập, để tick và xoá giống các mục khác
  const addRecipeItems = (picked: { name: string; amount: string }[]) => {
    const stamp = Date.now();
    setManual((cur) => picked.reduce((acc, it, i) => addManualItem(acc, it.name, it.amount, `r${stamp}-${i}`), cur));
  };
  const removeManual = (id: string) => {
    setManual((cur) => removeManualItem(cur, id));
    setChecked((cur) => {
      const next = new Set(cur);
      next.delete(`m:${id}`);
      return next;
    });
  };
  const toggle = (id: string) =>
    setChecked((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-4">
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

      <form onSubmit={addManual} className="flex flex-wrap gap-2">
        <input
          value={manualName}
          onChange={(e) => setManualName(e.target.value)}
          placeholder={t("grocery.manual.name")}
          aria-label={t("grocery.manual.name")}
          className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
        />
        <input
          value={manualAmount}
          onChange={(e) => setManualAmount(e.target.value)}
          placeholder={t("grocery.manual.amount")}
          aria-label={t("grocery.manual.amount")}
          className="w-36 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
        />
        <button
          type="submit"
          disabled={manualName.trim() === ""}
          className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40"
        >
          {t("grocery.manual.add")}
        </button>
      </form>

      {(items || manual.length > 0) && (
        <ul className="flex flex-col divide-y divide-white/[0.06]">
          {items?.map((it) => {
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
          {manual.map((it) => {
            const key = `m:${it.id}`;
            const done = checked.has(key);
            return (
              <li key={it.id} className="flex items-center gap-3 py-2.5">
                <label className="flex flex-1 cursor-pointer items-center gap-3">
                  <input type="checkbox" checked={done} onChange={() => toggle(key)} className="h-4 w-4 accent-[var(--color-accent)]" />
                  <span className={`flex-1 text-sm ${done ? "text-muted line-through" : ""}`}>{it.name}</span>
                  {it.amount && <span className={`text-sm font-bold ${done ? "text-muted" : "text-text"}`}>{it.amount}</span>}
                </label>
                <button type="button" onClick={() => removeManual(it.id)} className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-text">
                  {t("grocery.manual.remove")}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
    <DishRecipeCard onAddItems={addRecipeItems} />
    </div>
  );
}

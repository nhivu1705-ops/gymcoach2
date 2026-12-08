"use client";

import { useState, type FormEvent } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { translateApiMessage } from "@/lib/i18n/api-messages";
import { gramsLabel, normalizeDishName, MAX_DISH_NAME, type Recipe } from "@/lib/nutrition/dish-recipe";

export interface RecipeItemToAdd {
  name: string;
  amount: string;
}

interface Props {
  onAddItems: (items: RecipeItemToAdd[]) => void;
}

interface EditableIngredient {
  name: string;
  grams: number;
  checked: boolean;
}

// Người dùng gõ tên món → máy chủ hỏi AI → hiện kết quả ước lượng để người dùng sửa rồi mới thêm vào danh sách đi chợ.
export function DishRecipeCard({ onAddItems }: Props) {
  const { t, locale } = useLocale();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dish, setDish] = useState<string>("");
  const [ingredients, setIngredients] = useState<EditableIngredient[]>([]);
  const [steps, setSteps] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [added, setAdded] = useState(false);

  const estimate = async (e: FormEvent) => {
    e.preventDefault();
    const clean = normalizeDishName(name);
    if (clean === null) {
      setError(t("api.recipeName"));
      return;
    }
    setBusy(true);
    setError(null);
    setAdded(false);
    try {
      const res = await fetch("/api/generate-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: clean, lang: locale }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<Recipe> & { error?: string };
      if (!res.ok) {
        setError(data.error ? translateApiMessage(data.error, t) : t("recipe.errorNetwork"));
        return;
      }
      const recipe = data as Recipe;
      setDish(recipe.name);
      setIngredients(recipe.ingredients.map((it) => ({ ...it, checked: true })));
      setSteps(recipe.steps);
      setNote(recipe.note);
    } catch {
      setError(t("recipe.errorNetwork"));
    } finally {
      setBusy(false);
    }
  };

  const setGrams = (i: number, value: string) => {
    const grams = Number(value);
    setIngredients((cur) => cur.map((it, idx) => (idx === i ? { ...it, grams: Number.isFinite(grams) && grams >= 0 ? grams : it.grams } : it)));
  };
  const toggle = (i: number) => setIngredients((cur) => cur.map((it, idx) => (idx === i ? { ...it, checked: !it.checked } : it)));

  const addChecked = () => {
    const picked = ingredients.filter((it) => it.checked && it.grams > 0);
    if (picked.length === 0) return;
    onAddItems(picked.map((it) => ({ name: it.name, amount: gramsLabel(it.grams) })));
    setAdded(true);
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("recipe.title")}</div>
        <p className="mt-1 text-sm text-muted">{t("recipe.desc")}</p>
      </div>

      <form onSubmit={estimate} className="flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={MAX_DISH_NAME}
          placeholder={t("recipe.placeholder")}
          aria-label={t("recipe.placeholder")}
          className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
        />
        <button
          type="submit"
          disabled={busy || name.trim() === ""}
          className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40"
        >
          {busy ? t("recipe.working") : t("recipe.make")}
        </button>
      </form>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      {dish !== "" && (
        <div className="flex flex-col gap-4 border-t border-white/[0.06] pt-4">
          <div className="text-base font-black">{dish}</div>
          <p className="rounded-xl bg-surface px-3 py-2 text-xs text-muted">{t("recipe.review")}</p>
          {note && <p className="text-xs text-muted">{note}</p>}

          <div>
            <div className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-muted">{t("recipe.ingredients")}</div>
            <ul className="flex flex-col divide-y divide-white/[0.06]">
              {ingredients.map((it, i) => (
                <li key={`${it.name}-${i}`} className="flex items-center gap-3 py-2">
                  <input
                    type="checkbox"
                    checked={it.checked}
                    onChange={() => toggle(i)}
                    aria-label={it.name}
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  <span className={`flex-1 text-sm ${it.checked ? "" : "text-muted line-through"}`}>{it.name}</span>
                  <input
                    type="number"
                    min={0}
                    value={it.grams}
                    onChange={(e) => setGrams(i, e.target.value)}
                    aria-label={t("recipe.gramsAria", { name: it.name })}
                    className="w-20 rounded-lg border border-border bg-surface px-2 py-1 text-right text-sm text-text outline-none focus:border-accent"
                  />
                  <span className="text-xs text-muted">g</span>
                </li>
              ))}
            </ul>
          </div>

          {steps.length > 0 && (
            <div>
              <div className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-muted">{t("recipe.steps")}</div>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm">
                {steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={addChecked}
              disabled={!ingredients.some((it) => it.checked && it.grams > 0)}
              className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40"
            >
              {t("recipe.addChecked")}
            </button>
            {added && <span className="text-sm text-muted">{t("recipe.added")}</span>}
          </div>
        </div>
      )}
    </Card>
  );
}

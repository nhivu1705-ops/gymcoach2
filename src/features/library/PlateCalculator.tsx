"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { platesPerSide } from "@/lib/session/plates";
import { useLocale } from "@/features/i18n/LocaleProvider";

const BARS = [20, 15, 10] as const;

// Nhập tổng tải, app cho biết mỗi bên cần những đĩa nào.
export function PlateCalculator() {
  const { t } = useLocale();
  const [target, setTarget] = useState("60");
  const [bar, setBar] = useState<(typeof BARS)[number]>(20);
  const value = Number(target.replace(",", "."));
  const valid = Number.isFinite(value) && value >= 0 && value <= 500;
  const result = useMemo(() => (valid ? platesPerSide(value, bar) : null), [valid, value, bar]);

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("plate.title")}</div>
        <p className="mt-1 text-sm text-muted">{t("plate.desc")}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          {t("plate.total")}
          <input inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-base text-text outline-none focus:border-accent" />
        </label>
        <div className="flex flex-col gap-1.5 text-sm font-semibold">
          {t("plate.bar")}
          <div role="radiogroup" aria-label={t("plate.barAria")} className="grid grid-cols-3 gap-1">
            {BARS.map((b) => (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={bar === b}
                onClick={() => setBar(b)}
                className={`rounded-xl border px-2 py-3 text-sm font-bold ${bar === b ? "border-text bg-text text-bg" : "border-border text-muted hover:text-text"}`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!valid && <p className="text-sm text-danger">{t("plate.invalid")}</p>}
      {result && valid && (
        <div className="flex flex-col gap-3">
          {result.perSide.length === 0 ? (
            <p className="text-sm text-muted">{t("plate.barOnly")}</p>
          ) : (
            <div className="flex flex-wrap gap-2" aria-label={t("plate.platesAria")}>
              {result.perSide.map((p, i) => (
                <span key={i} className="rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-sm font-black text-accent">
                  {p} kg
                </span>
              ))}
            </div>
          )}
          <p className="text-sm text-muted">
            {t("plate.result", { plates: result.perSide.length ? result.perSide.join(" + ") : t("plate.none"), achieved: result.achievedKg, short: result.leftoverKg > 0 ? t("plate.short", { n: result.leftoverKg }) : "" })}
          </p>
        </div>
      )}
    </Card>
  );
}

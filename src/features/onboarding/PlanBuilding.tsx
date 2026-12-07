"use client";

import { useEffect, useState } from "react";
import { planStages } from "@/lib/onboarding/plan-stages";
import type { Onboarding } from "@/lib/onboarding/onboarding";
import { useLocale } from "@/features/i18n/LocaleProvider";

const DURATION_MS = 3200;
const TICK_MS = 40;
const RING = 2 * Math.PI * 44;

// Màn chờ ngắn sau bảng hỏi: vòng tiến độ và các dòng trạng thái lấy từ câu trả lời của người dùng.
export function PlanBuilding({ data, onDone }: { data: Onboarding; onDone: () => void }) {
  const { t, locale } = useLocale();
  const [pct, setPct] = useState(0);
  const lines = planStages(data, locale);

  useEffect(() => {
    const started = Date.now();
    const id = setInterval(() => {
      const p = Math.min(100, Math.round(((Date.now() - started) / DURATION_MS) * 100));
      setPct(p);
      if (p >= 100) {
        clearInterval(id);
        setTimeout(onDone, 300);
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [onDone]);

  const shown = Math.min(lines.length, Math.floor((pct / 100) * lines.length) + 1);

  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-6 py-8 text-center">
      <div className="relative h-40 w-40">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="6" className="text-accent" />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            className="text-accent transition-[stroke-dashoffset] duration-100"
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - pct / 100)}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-3xl font-black">{pct}%</span>
      </div>
      <p className="text-lg font-bold">{t("ob.plan.title")}</p>
      <ul className="flex w-full max-w-xs flex-col gap-2 text-left text-sm">
        {lines.slice(0, shown).map((l) => (
          <li key={l} className="flex items-center gap-2">
            <span aria-hidden className="text-accent">✓</span>
            <span>{l}</span>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onDone} className="text-xs font-semibold text-muted underline-offset-4 hover:underline">
        {t("ob.plan.skip")}
      </button>
    </div>
  );
}

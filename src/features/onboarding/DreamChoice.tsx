"use client";

import { BUILD_SHAPE, DREAM_OPTIONS, type Build } from "@/lib/onboarding/dream";
import type { Goal } from "@/lib/session/plan";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";

// Nhãn hiển thị theo ngôn ngữ; lib/onboarding/dream giữ bản tiếng Việt làm mặc định.
const DREAM_KEY: Record<Goal, { label: MessageKey; hint: MessageKey }> = {
  fatloss: { label: "ob.dream.fatloss.label", hint: "ob.dream.fatloss.hint" },
  base: { label: "ob.dream.base.label", hint: "ob.dream.base.hint" },
  muscle: { label: "ob.dream.muscle.label", hint: "ob.dream.muscle.hint" },
};

// Ba thẻ hình dáng vẽ bằng SVG (không dùng ảnh ngoài). Chọn thẻ nào thì đặt mục tiêu tương ứng.
export function DreamChoice({ value, onChange }: { value: Goal; onChange: (g: Goal) => void }) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-black">{t("ob.dream.title")}</h2>
      <div role="radiogroup" aria-label={t("ob.dream.title")} className="grid grid-cols-3 gap-2">
        {DREAM_OPTIONS.map((o) => {
          const active = o.goal === value;
          return (
            <button
              key={o.goal}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.goal)}
              className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-center transition-colors ${
                active ? "border-accent bg-accent/10 text-accent" : "border-border text-muted hover:text-text"
              }`}
            >
              <BodyFigure build={o.build} className="h-28 w-auto" />
              <span className="text-sm font-bold leading-tight text-text">{t(DREAM_KEY[o.goal].label)}</span>
              <span className="text-[11px] leading-snug text-muted">{t(DREAM_KEY[o.goal].hint)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BodyFigure({ build, className }: { build: Build; className?: string }) {
  const s = BUILD_SHAPE[build];
  const cx = 40;
  const torso = `M${cx - s.shoulder},36 L${cx + s.shoulder},36 L${cx + s.waist},60 L${cx + s.hip},96 L${cx - s.hip},96 L${cx - s.waist},60 Z`;
  return (
    <svg viewBox="0 0 80 160" aria-hidden className={className} fill="currentColor">
      <circle cx={cx} cy={18} r={12} />
      <path d={torso} />
      <rect x={cx - s.shoulder - s.arm + 1} y={36} width={s.arm} height={54} rx={s.arm / 2} />
      <rect x={cx + s.shoulder - 1} y={36} width={s.arm} height={54} rx={s.arm / 2} />
      <rect x={cx - s.hip} y={94} width={s.leg} height={58} rx={s.leg / 2} />
      <rect x={cx + s.hip - s.leg} y={94} width={s.leg} height={58} rx={s.leg / 2} />
    </svg>
  );
}

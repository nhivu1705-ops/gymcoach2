"use client";

import { LOCALES, type Locale } from "@/lib/i18n/i18n";
import { useLocale } from "./LocaleProvider";

const NAMES: Record<Locale, string> = { vi: "VI", en: "EN" };

// Nút chuyển ngôn ngữ dạng hai ô. `compact` dùng cho góc màn hình điện thoại.
export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <div role="group" aria-label={t("lang.label")} className={`inline-flex rounded-full border border-white/10 bg-zinc-900/80 p-0.5 backdrop-blur-xl ${compact ? "text-[11px]" : "text-xs"}`}>
      {LOCALES.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(code)}
            className={`rounded-full font-black transition-colors ${compact ? "px-2.5 py-1" : "px-3 py-1.5"} ${active ? "bg-accent text-accent-ink" : "text-muted hover:text-text"}`}
          >
            {NAMES[code]}
          </button>
        );
      })}
    </div>
  );
}

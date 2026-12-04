"use client";

import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { useStoredValue } from "@/hooks/useStoredValue";
import { DEFAULT_LOCALE, isLocale, LOCALE_KEY, translate, type Locale, type MessageKey } from "@/lib/i18n/i18n";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => undefined,
  t: (key, vars) => translate(DEFAULT_LOCALE, key, vars),
});

// Ngôn ngữ là tuỳ chọn của từng trình duyệt nên lưu localStorage, không đồng bộ lên server.
// Mặc định tiếng Việt cho đến khi người dùng đổi.
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useStoredValue<Locale>(LOCALE_KEY, isLocale, DEFAULT_LOCALE);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback((key: MessageKey, vars?: Record<string, string | number>) => translate(locale, key, vars), [locale]);

  return <LocaleContext.Provider value={{ locale, setLocale, t }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

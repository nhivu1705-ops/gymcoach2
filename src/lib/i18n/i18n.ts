// Dịch giao diện. Thuần TS, không đọc localStorage hay DOM: trình duyệt truyền locale vào.
import { EN, VI, type MessageKey } from "./messages";

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "vi";
export const LOCALE_KEY = "gc:locale";

export const isLocale = (v: unknown): v is Locale => v === "vi" || v === "en";

export type { MessageKey };

const TABLES: Record<Locale, Record<MessageKey, string>> = { vi: VI, en: EN };

/**
 * Lấy chuỗi theo locale và thay {tên} bằng vars. Thiếu biến thì giữ nguyên {tên} để lỗi lộ ra
 * ngay trên màn hình thay vì im lặng.
 */
export function translate(locale: Locale, key: MessageKey, vars?: Record<string, string | number>): string {
  const text = TABLES[locale][key] ?? VI[key];
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}

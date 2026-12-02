"use client";

import { useSyncExternalStore } from "react";
import { writeJSON } from "@/lib/storage";

// Các hook đăng ký để báo khi giá trị đổi trong cùng tab
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

// Cache theo chuỗi thô: useSyncExternalStore cần cùng một tham chiếu khi dữ liệu không đổi
const cache = new Map<string, { raw: string | null; value: unknown }>();

function readCached<T>(key: string, validate: (v: unknown) => v is T, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    raw = null;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;

  let value: T = fallback;
  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (validate(parsed)) value = parsed;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

/**
 * Giá trị lưu trong localStorage, đồng bộ qua useSyncExternalStore.
 * Lúc render phía server dùng fallback, nên không lệch khi hydrate.
 * fallback nên là hằng số (cùng tham chiếu) để tránh render lại thừa.
 */
export function useStoredValue<T>(key: string, validate: (v: unknown) => v is T, fallback: T): [T, (v: T) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => readCached(key, validate, fallback),
    () => fallback,
  );
  const set = (v: T) => {
    writeJSON(key, v);
    listeners.forEach((l) => l());
  };
  return [value, set];
}

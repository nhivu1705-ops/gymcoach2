"use client";

import { useSyncExternalStore } from "react";
import { localDateKey } from "@/lib/progress/history";

// Ngày hôm nay chỉ đọc trong trình duyệt. Lúc prerender trả về null để không đọc giờ khi build.
const subscribeNoop = () => () => {};
const clientKey = () => localDateKey(new Date());
const serverKey = () => null;

export function useTodayKey(): string | null {
  return useSyncExternalStore(subscribeNoop, clientKey, serverKey);
}

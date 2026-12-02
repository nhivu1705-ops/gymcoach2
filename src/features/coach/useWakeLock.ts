"use client";

import { useEffect } from "react";
import { shouldRequestWakeLock } from "@/lib/session/wake-lock";

interface ScreenLock {
  readonly released: boolean;
  release(): Promise<void>;
}
type WakeLockApi = { request(type: "screen"): Promise<ScreenLock> };

/**
 * Giữ màn hình sáng khi đang bật. Tự nhả khi unmount (kết thúc hiệp hoặc buổi tập),
 * và xin lại khi người dùng quay lại tab. Không hỗ trợ thì bỏ qua, app vẫn chạy bình thường.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === "undefined") return;
    const api = (navigator as Navigator & { wakeLock?: WakeLockApi }).wakeLock;
    if (!api) return;

    let lock: ScreenLock | null = null;
    let disposed = false;

    const hasActive = () => lock !== null && !lock.released;
    const request = async () => {
      try {
        const next = await api.request("screen");
        if (disposed) {
          void next.release().catch(() => {});
          return;
        }
        lock = next;
      } catch {
        lock = null; // bị từ chối hoặc pin thấp: không sao, chỉ là không giữ sáng
      }
    };

    const onVisibility = () => {
      if (shouldRequestWakeLock(document.visibilityState === "visible" ? "visible" : "hidden", hasActive())) {
        void request();
      }
    };

    void request();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", onVisibility);
      const current = lock;
      lock = null;
      if (current && !current.released) void current.release().catch(() => {});
    };
  }, [active]);
}

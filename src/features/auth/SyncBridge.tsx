"use client";

import { useEffect } from "react";
import { buildBackup, BACKUP_KEYS, restoreBackup } from "@/lib/backup/backup";

const PUSH_EVERY_MS = 15000;
const RELOADED_FLAG = "gc-synced-reload";
/** Sự kiện báo đã kéo dữ liệu từ máy chủ xong (hoặc không có gì để kéo). */
export const SYNC_DONE = "gc-sync-done";
/** Báo sau khi đăng nhập, đăng ký hoặc đăng xuất để bộ đồng bộ chạy lại với phiên mới. */
export const SESSION_CHANGED = "gc-session-changed";

// Khi đã đăng nhập: kéo dữ liệu từ máy chủ về, rồi đẩy thay đổi lên định kỳ và khi rời trang.
// Máy chủ là nguồn chính: dữ liệu tải về ghi đè dữ liệu trên máy này.
export function SyncBridge() {
  useEffect(() => {
    let alive = true;
    let lastSent = "";
    let ready = false;
    let started = false;

    const snapshot = () => JSON.stringify(buildBackup(localStorage, new Date()).data);

    const push = async () => {
      if (!ready) return;
      const current = snapshot();
      if (current === lastSent || current === "{}") return;
      try {
        const res = await fetch("/api/data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildBackup(localStorage, new Date())),
          keepalive: true,
        });
        if (res.ok) lastSent = current;
      } catch {
        /* sẽ thử lại lần sau */
      }
    };

    const start = async () => {
      if (started) return;
      started = true;
      try {
        const me = await fetch("/api/auth/me", { cache: "no-store" });
        if (!me.ok || !alive) return;
        const r = await fetch("/api/data", { cache: "no-store" });
        if (!r.ok || !alive) return;
        const { data } = (await r.json()) as { data: Record<string, unknown> | null };
        if (data) {
          const before = snapshot();
          restoreBackup(data as Parameters<typeof restoreBackup>[0], localStorage);
          if (snapshot() !== before && !sessionStorage.getItem(RELOADED_FLAG)) {
            // Các màn hình đọc dữ liệu lúc dựng, nên tải lại một lần để thấy dữ liệu mới
            sessionStorage.setItem(RELOADED_FLAG, "1");
            window.location.reload();
            return;
          }
        }
        sessionStorage.removeItem(RELOADED_FLAG);
        lastSent = snapshot();
        ready = true;
      } catch {
        /* không đồng bộ được thì app vẫn chạy trên máy này */
      } finally {
        started = false;
        window.dispatchEvent(new Event(SYNC_DONE));
      }
    };
    void start();
    const onSessionChanged = () => {
      ready = false;
      lastSent = "";
      sessionStorage.removeItem(RELOADED_FLAG);
      void start();
    };
    window.addEventListener(SESSION_CHANGED, onSessionChanged);

    const timer = window.setInterval(push, PUSH_EVERY_MS);
    const onHide = () => {
      if (document.visibilityState === "hidden") void push();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      alive = false;
      window.removeEventListener(SESSION_CHANGED, onSessionChanged);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);
  return null;
}

/** Xoá dữ liệu tập khỏi máy này, dùng khi đăng xuất để máy dùng chung không lộ dữ liệu. */
export function clearLocalData() {
  for (const key of Object.values(BACKUP_KEYS)) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* bỏ qua */
    }
  }
}

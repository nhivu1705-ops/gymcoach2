"use client";

import { useEffect } from "react";

// Đăng ký service worker tối giản. Nếu trình duyệt không hỗ trợ thì bỏ qua.
export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* không đăng ký được thì app vẫn chạy bình thường */
    });
  }, []);
  return null;
}

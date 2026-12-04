"use client";

import { useEffect, useState } from "react";
import { applyRuntimeTuning } from "@/lib/pose/exercises";
import { parseTuningFile } from "@/lib/pose/tuning";
import { BASE_EXERCISES } from "@/lib/pose/exercises";

// Tải tinh chỉnh ngưỡng từ máy chủ một lần khi mở trang tập. Lỗi mạng thì dùng cấu hình gốc, không chặn buổi tập.
export function useExerciseTuning(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const finish = () => {
      if (!cancelled) setReady(true);
    };
    fetch("/api/exercise-tuning", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((raw: unknown) => {
        applyRuntimeTuning(parseTuningFile(raw, BASE_EXERCISES));
      })
      .catch(() => {
        applyRuntimeTuning(parseTuningFile(null, BASE_EXERCISES));
      })
      .finally(finish);
    return () => {
      cancelled = true;
    };
  }, []);
  return ready;
}

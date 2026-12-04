// Xuất lịch sử buổi tập thành CSV để mở bằng Excel hoặc Google Sheets. Hàm thuần.
import { EXERCISES } from "../pose/exercises";
import type { SessionRecord } from "./history";

const FEELING: Record<string, string> = { light: "Nhẹ", moderate: "Vừa sức", hard: "Nặng" };

/** Bọc ô theo chuẩn CSV: có dấu phẩy, ngoặc kép hoặc xuống dòng thì đặt trong ngoặc kép. */
export function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Mỗi hiệp là một dòng. Có BOM ở đầu để Excel đọc đúng tiếng Việt. */
export function sessionsToCsv(sessions: readonly SessionRecord[]): string {
  const header = ["ngay", "gio", "bai", "hiep", "rep_chuan", "tong_lan", "cam_nhan"];
  const rows = [...sessions]
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .flatMap((s) =>
      s.sets.map((set) => {
        const d = new Date(s.startedAt);
        const pad = (n: number) => String(n).padStart(2, "0");
        return [
          `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
          `${pad(d.getHours())}:${pad(d.getMinutes())}`,
          EXERCISES[set.exercise as keyof typeof EXERCISES]?.name ?? set.exercise,
          set.setNumber,
          set.validReps,
          set.totalAttempts,
          set.feeling ? FEELING[set.feeling] ?? "" : "",
        ].map(csvCell).join(",");
      }),
    );
  return "﻿" + [header.join(","), ...rows].join("\r\n") + "\r\n";
}

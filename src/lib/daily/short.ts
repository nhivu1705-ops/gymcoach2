// Phiên bản ngắn của một buổi: mỗi bài một hiệp, giữ các bài đầu cho vừa thời gian. Hàm thuần.
import type { ProgramItem } from "../program/program";
import { buildCustomSets, estimateMinutes } from "../session/plan";

/** Thời lượng của phiên bản ngắn, phút. */
export const SHORT_MINUTES = 10;

function minutesOf(items: readonly ProgramItem[]): number {
  return estimateMinutes(items.flatMap((i) => buildCustomSets(i.exercise, i.sets, i.target, i.restSec)));
}

/** Giữ các bài đầu theo thứ tự buổi, mỗi bài một hiệp, cho đến khi vượt thời lượng. Luôn có ít nhất một bài. */
export function shortVersion(items: readonly ProgramItem[], budgetMin = SHORT_MINUTES): ProgramItem[] {
  const out: ProgramItem[] = [];
  for (const it of items) {
    const candidate = { ...it, sets: 1 };
    if (out.length > 0 && minutesOf([...out, candidate]) > budgetMin) break;
    out.push(candidate);
  }
  return out;
}

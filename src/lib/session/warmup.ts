// Khởi động và giãn cơ. Không cần camera AI. Hàm thuần.
import type { MuscleGroup } from "@/types/exercise";
import type { MessageKey } from "@/lib/i18n/i18n";

export interface Move {
  id: string;
  /** Khoá dịch của tên và câu nhắc; UI tự dịch theo ngôn ngữ đang chọn. */
  nameKey: MessageKey;
  cueKey: MessageKey;
  seconds: number;
  /** Mã bài trong thư viện để vẽ hình minh họa đơn giản. */
  figure: string;
  /** Nhóm cơ được giãn (dùng cho giãn cơ). */
  groups: MuscleGroup[];
}

export const WARMUP_MOVES: readonly Move[] = [
  { id: "arm-circles", nameKey: "wu.arm-circles.n", cueKey: "wu.arm-circles.c", seconds: 30, figure: "lateral-raise", groups: [] },
  { id: "hip-circles", nameKey: "wu.hip-circles.n", cueKey: "wu.hip-circles.c", seconds: 30, figure: "lunge", groups: [] },
  { id: "chest-opener", nameKey: "wu.chest-opener.n", cueKey: "wu.chest-opener.c", seconds: 30, figure: "lateral-raise", groups: [] },
  { id: "march", nameKey: "wu.march.n", cueKey: "wu.march.c", seconds: 30, figure: "high-knees", groups: [] },
  { id: "ankle-rolls", nameKey: "wu.ankle-rolls.n", cueKey: "wu.ankle-rolls.c", seconds: 30, figure: "calf-raise", groups: [] },
];

export const COOLDOWN_STRETCHES: readonly Move[] = [
  { id: "quad-stretch", nameKey: "wu.quad-stretch.n", cueKey: "wu.quad-stretch.c", seconds: 30, figure: "lunge", groups: ["legs"] },
  { id: "hamstring-stretch", nameKey: "wu.hamstring-stretch.n", cueKey: "wu.hamstring-stretch.c", seconds: 30, figure: "romanian-deadlift", groups: ["hips", "legs"] },
  { id: "glute-stretch", nameKey: "wu.glute-stretch.n", cueKey: "wu.glute-stretch.c", seconds: 30, figure: "glute-bridge", groups: ["hips"] },
  { id: "chest-stretch", nameKey: "wu.chest-stretch.n", cueKey: "wu.chest-stretch.c", seconds: 30, figure: "pushup", groups: ["chest_back", "arms"] },
  { id: "shoulder-stretch", nameKey: "wu.shoulder-stretch.n", cueKey: "wu.shoulder-stretch.c", seconds: 30, figure: "lateral-raise", groups: ["arms"] },
  { id: "back-twist", nameKey: "wu.back-twist.n", cueKey: "wu.back-twist.c", seconds: 30, figure: "superman", groups: ["core", "chest_back"] },
  { id: "child-pose", nameKey: "wu.child-pose.n", cueKey: "wu.child-pose.c", seconds: 30, figure: "superman", groups: ["core", "chest_back", "fullbody"] },
];

/** Chọn các bài giãn phù hợp nhóm cơ vừa tập. Luôn có ít nhất hai bài để không bị trống. */
export function cooldownFor(groups: readonly MuscleGroup[]): Move[] {
  const picked = COOLDOWN_STRETCHES.filter((m) => m.groups.some((g) => groups.includes(g)));
  const fallback = COOLDOWN_STRETCHES.filter((m) => m.groups.includes("fullbody") || m.id === "back-twist");
  const list = picked.length >= 2 ? picked : [...picked, ...fallback.filter((m) => !picked.includes(m))];
  return list.slice(0, 5);
}

export function totalSeconds(moves: readonly Move[]): number {
  return moves.reduce((s, m) => s + m.seconds, 0);
}

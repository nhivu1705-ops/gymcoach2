// Khởi động và giãn cơ. Không cần camera AI. Hàm thuần.
import type { MuscleGroup } from "@/types/exercise";

export interface Move {
  id: string;
  name: string;
  cue: string;
  seconds: number;
  /** Mã bài trong thư viện để vẽ hình minh họa đơn giản. */
  figure: string;
  /** Nhóm cơ được giãn (dùng cho giãn cơ). */
  groups: MuscleGroup[];
}

export const WARMUP_MOVES: readonly Move[] = [
  { id: "arm-circles", name: "Xoay vai", cue: "Xoay hai vai chậm, 10 vòng mỗi chiều", seconds: 30, figure: "lateral-raise", groups: [] },
  { id: "hip-circles", name: "Xoay hông", cue: "Hai tay chống hông, xoay hông tròn đều", seconds: 30, figure: "lunge", groups: [] },
  { id: "chest-opener", name: "Mở ngực", cue: "Dang tay ra sau, mở ngực, giữ hơi thở đều", seconds: 30, figure: "lateral-raise", groups: [] },
  { id: "march", name: "Bước tại chỗ", cue: "Nâng gối nhẹ nhàng, tăng dần nhịp", seconds: 30, figure: "high-knees", groups: [] },
  { id: "ankle-rolls", name: "Xoay cổ chân", cue: "Xoay cổ chân tròn đều cả hai bên", seconds: 30, figure: "calf-raise", groups: [] },
];

export const COOLDOWN_STRETCHES: readonly Move[] = [
  { id: "quad-stretch", name: "Giãn đùi trước", cue: "Co gót về mông, giữ 30 giây mỗi bên", seconds: 30, figure: "lunge", groups: ["legs"] },
  { id: "hamstring-stretch", name: "Giãn đùi sau", cue: "Cúi nhẹ, giữ lưng thẳng, giữ 30 giây", seconds: 30, figure: "romanian-deadlift", groups: ["hips", "legs"] },
  { id: "glute-stretch", name: "Giãn mông", cue: "Gác mắt cá lên đùi đối diện, giữ 30 giây", seconds: 30, figure: "glute-bridge", groups: ["hips"] },
  { id: "chest-stretch", name: "Giãn ngực", cue: "Tay chống khung cửa, xoay người nhẹ ra sau", seconds: 30, figure: "pushup", groups: ["chest_back", "arms"] },
  { id: "shoulder-stretch", name: "Giãn vai", cue: "Kéo một tay qua ngực, giữ 30 giây mỗi bên", seconds: 30, figure: "lateral-raise", groups: ["arms"] },
  { id: "back-twist", name: "Xoắn lưng", cue: "Nằm ngửa, xoay hông sang hai bên", seconds: 30, figure: "superman", groups: ["core", "chest_back"] },
  { id: "child-pose", name: "Tư thế em bé", cue: "Quỳ, ngồi gót, thả người xuống, thở chậm", seconds: 30, figure: "superman", groups: ["core", "chest_back", "fullbody"] },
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

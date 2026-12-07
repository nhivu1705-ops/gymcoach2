import type { ExerciseConfig } from "./types";

// Squat một chân: góc gối chân trụ (nhỏ nhất) chạm ~100° là đủ sâu. Ngưỡng suy từ squat hai chân,
// chưa kiểm chứng bằng video thật. Lỗi nặng: thân nghiêng quá 50°. Lỗi nhẹ: gót chân nhấc.
export const SINGLE_LEG_SQUAT: ExerciseConfig = {
  id: "single-leg-squat",
  name: "Squat một chân",
  breathing: "Hít vào khi xuống · Thở ra khi đứng lên",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
    heel: { kind: "heelLift", agg: "max" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [
    { id: "torso", label: "Lưng cúi quá nhiều", severity: "major", metric: "torso", when: "above", threshold: 50, highlight: ["shoulder", "hip"], cue: "Giữ lưng thẳng, ngực mở" },
    { id: "heel", label: "Gót chân nhấc lên", severity: "minor", metric: "heel", when: "above", threshold: 0.08, highlight: ["ankle"], cue: "Gót chân giữ chặt sàn" },
  ],
};

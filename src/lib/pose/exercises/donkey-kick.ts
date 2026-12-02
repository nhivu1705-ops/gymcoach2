import type { ExerciseConfig } from "./types";

// Đá chân sau khi quỳ 4 điểm. Đo 180° − góc gối (hông-gối-cổ chân):
// thu gối ≈ 90 (ready), đá thẳng ≈ 170 (goal ≤ 35). Chưa đo được độ võng lưng.
export const DONKEY_KICK: ExerciseConfig = {
  id: "donkey-kick",
  name: "Đá chân sau",
  breathing: "Thở ra khi đá chân lên · Hít vào khi thu gối",
  avoidForInjuries: ["lowerBack"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "mean", invert: true },
  },
  descendBelow: 60,
  ascendAbove: 85,
  goalAngle: 35,
  faults: [],
};

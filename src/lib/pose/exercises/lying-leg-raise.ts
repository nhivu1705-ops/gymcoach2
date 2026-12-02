import type { ExerciseConfig } from "./types";

// Nằm nâng chân: góc vai-hông-cổ chân ≈ 180 khi chân duỗi thẳng trên sàn,
// ≈ 90 khi nâng vuông góc. Ready > 158°, bắt đầu < 150°, đạt ≤ 105°.
// Lỗi nặng: co gối quá 30° (góc hông-gối-cổ chân dưới 150°).
export const LYING_LEG_RAISE: ExerciseConfig = {
  id: "lying-leg-raise",
  name: "Nâng chân nằm",
  breathing: "Thở ra khi nâng chân · Hít vào khi hạ xuống",
  avoidForInjuries: ["lowerBack"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "ankle"], agg: "mean" },
    knee: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 150,
  ascendAbove: 158,
  goalAngle: 105,
  faults: [
    { id: "kneeBend", label: "Co gối quá nhiều", severity: "major", metric: "knee", when: "below", threshold: 150, highlight: ["knee"], cue: "Giữ chân thẳng khi nâng" },
  ],
};

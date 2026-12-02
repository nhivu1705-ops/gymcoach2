import type { ExerciseConfig } from "./types";

// Nâng chân ngang đứng: góc vai-hông-cổ chân = 180 khi khép chân, giảm khi đá ngang.
// Ready > 172°, bắt đầu < 165°, đạt > 40° khi góc ≤ 140°. Lỗi nặng: nghiêng thân quá 10°.
export const SIDE_LEG_RAISE: ExerciseConfig = {
  id: "side-leg-raise",
  name: "Nâng chân ngang",
  breathing: "Thở ra khi nâng chân · Hít vào khi hạ xuống",
  avoidForInjuries: [],
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "ankle"], agg: "min" },
    lean: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 165,
  ascendAbove: 172,
  goalAngle: 140,
  faults: [
    { id: "lean", label: "Nghiêng thân quá nhiều", severity: "major", metric: "lean", when: "above", threshold: 10, highlight: ["shoulder", "hip"], cue: "Giữ thân thẳng, chỉ đá chân" },
  ],
};

import type { ExerciseConfig } from "./types";

// Dang tay ngang vai: đo góc hông-vai-cổ tay rồi đảo (180° − góc), tay thả xuống ≈ 180.
// Hạ tay < 25° (ready), dang ngang vai > 80° (goal). Lỗi nặng: vung tay quá 115°.
export const LATERAL_RAISE: ExerciseConfig = {
  id: "lateral-raise",
  name: "Dang tay ngang vai",
  breathing: "Thở ra khi dang tay · Hít vào khi hạ xuống",
  avoidForInjuries: ["shoulder"],
  requiredJoints: ["hip", "shoulder", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "wrist"], agg: "mean", invert: true },
  },
  descendBelow: 140,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [
    { id: "tooHigh", label: "Vung tay quá cao", severity: "major", metric: "primary", when: "below", threshold: 65, highlight: ["shoulder"], cue: "Dừng ngang vai, không vung cao" },
  ],
};

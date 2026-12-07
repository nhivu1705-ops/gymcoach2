import type { ExerciseConfig } from "./types";

// Nâng tạ trước: đo góc hông-vai-cổ tay rồi đảo (180° − góc), tay thả xuống ≈ 170.
// Nâng đến ngang vai (~90°) là đủ; nâng quá cao (trên ~115°) là lỗi nặng. Chưa kiểm chứng bằng video thật.
export const FRONT_RAISE: ExerciseConfig = {
  id: "front-raise",
  name: "Nâng tạ trước",
  breathing: "Thở ra khi nâng · Hít vào khi hạ xuống",
  avoidForInjuries: ["shoulder"],
  requiredJoints: ["hip", "shoulder", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "wrist"], agg: "mean", invert: true },
  },
  descendBelow: 140,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [
    { id: "tooHigh", label: "Nâng quá cao", severity: "major", metric: "primary", when: "below", threshold: 65, highlight: ["shoulder"], cue: "Dừng ngang vai, không nâng quá cao" },
  ],
};

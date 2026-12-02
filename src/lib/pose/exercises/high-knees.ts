import type { ExerciseConfig } from "./types";

// Chạy nâng cao đùi: mỗi lần nâng một đùi lên ngang hông (góc vai-hông-gối < 100°) là một rep.
// Lỗi nhẹ: thân ngả ra sau quá 15°.
export const HIGH_KNEES: ExerciseConfig = {
  id: "high-knees",
  name: "Chạy nâng cao đùi",
  breathing: "Thở đều theo nhịp chạy",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "min" },
    lean: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 150,
  ascendAbove: 165,
  goalAngle: 100,
  faults: [
    { id: "lean", label: "Thân ngả ra sau", severity: "minor", metric: "lean", when: "above", threshold: 15, highlight: ["shoulder"], cue: "Giữ thân thẳng, nâng gối cao hơn" },
  ],
};

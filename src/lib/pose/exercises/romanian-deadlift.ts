import type { ExerciseConfig } from "./types";

// Romanian deadlift: đứng thẳng > 160°, gập hông xuống < 115° (góc vai-hông-gối).
// Lỗi nặng: gối gập quá 30° (thành squat).
export const ROMANIAN_DEADLIFT: ExerciseConfig = {
  id: "romanian-deadlift",
  name: "Gập hông (RDL)",
  breathing: "Hít vào khi gập xuống · Thở ra khi đứng lên",
  avoidForInjuries: ["lowerBack"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "mean" },
    knee: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 140,
  ascendAbove: 160,
  goalAngle: 115,
  faults: [
    { id: "kneeBend", label: "Gối gập quá nhiều (giống squat)", severity: "major", metric: "knee", when: "below", threshold: 150, highlight: ["knee"], cue: "Giữ gối hơi cong cố định, đẩy hông ra sau" },
  ],
};

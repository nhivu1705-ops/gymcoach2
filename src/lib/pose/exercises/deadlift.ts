import type { ExerciseConfig } from "./types";

// Deadlift: đứng thẳng > 160°, gập hông xuống < 140°, đủ sâu ở 115° (vai-hông-gối), cùng khuôn RDL.
// Gối gập quá 100° (thành squat) là lỗi nặng. Ngưỡng chưa kiểm chứng bằng video thật.
export const DEADLIFT: ExerciseConfig = {
  id: "deadlift",
  name: "Deadlift",
  breathing: "Hít vào trước khi kéo · Thở ra khi đứng lên",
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
    { id: "kneeBend", label: "Gối gập quá nhiều (giống squat)", severity: "major", metric: "knee", when: "below", threshold: 100, highlight: ["knee"], cue: "Đẩy hông ra sau, giữ lưng thẳng" },
  ],
};

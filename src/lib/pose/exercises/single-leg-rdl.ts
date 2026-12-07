import type { ExerciseConfig } from "./types";

// RDL một chân với tạ đơn: cùng khuôn RDL hai chân. Đứng thẳng > 160°, gập hông < 140°, đủ sâu ở 115°.
// Lỗi nặng: gối gập quá 30° (thành squat). Ngưỡng chưa kiểm chứng bằng video thật.
export const SINGLE_LEG_RDL: ExerciseConfig = {
  id: "single-leg-rdl",
  name: "Gập hông một chân",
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

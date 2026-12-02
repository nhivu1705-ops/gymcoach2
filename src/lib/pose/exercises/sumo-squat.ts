import type { ExerciseConfig } from "./types";

// Sumo squat: cùng ngưỡng với squat (xuống < 100°, lên > 160°). Lỗi nặng: lưng đổ về trước quá 45°.
export const SUMO_SQUAT: ExerciseConfig = {
  id: "sumo-squat",
  name: "Sumo squat",
  breathing: "Hít vào khi xuống · Thở ra khi đứng lên",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "mean" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [
    { id: "torso", label: "Lưng đổ về trước", severity: "major", metric: "torso", when: "above", threshold: 45, highlight: ["shoulder", "hip"], cue: "Giữ ngực mở, lưng thẳng" },
  ],
};

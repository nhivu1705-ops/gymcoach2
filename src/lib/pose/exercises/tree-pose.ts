import type { ExerciseConfig } from "./types";

// Cây đứng: đứng một chân, chân kia gập đặt lên cẳng/đùi. Lấy góc gối nhỏ nhất (chân gập) để kiểm tra.
// Gập trong 40°–110° là đúng tư thế; chân nâng gần thẳng (trên 120°) thì nhắc gập gối.
// Chưa kiểm chứng bằng video thật.
export const TREE_POSE: ExerciseConfig = {
  id: "tree-pose",
  name: "Tree pose",
  mode: "hold",
  breathing: "Thở đều, nhìn một điểm cố định",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 40,
    max: 110,
    hint: "Đứng một chân, đặt bàn chân chân kia lên cẳng hoặc đùi, tránh đặt lên đầu gối.",
    tooHighCue: "Gập gối chân nâng nhiều hơn",
    highlight: ["knee"],
  },
  faults: [
    { id: "straight", label: "Chân nâng thẳng", severity: "minor", metric: "primary", when: "above", threshold: 120, highlight: ["knee"], cue: "Gập gối chân nâng, đặt bàn chân lên cẳng" },
  ],
};

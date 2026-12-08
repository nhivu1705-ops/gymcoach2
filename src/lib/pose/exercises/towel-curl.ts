import type { ExerciseConfig } from "./types";

// Cuốn khăn chống lại lực chân: giữ đếm giây, đo gối. Chưa kiểm chứng bằng video thật.
export const TOWEL_CURL: ExerciseConfig = {
  id: "towel-curl",
  name: "Towel curl",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 100,
    max: 160,
    hint: "Cuốn khăn bằng bàn chân, giữ gối gập vừa phải.",
    tooHighCue: "Gối duỗi thẳng quá",
    highlight: ["knee"],
  },
  faults: [],
};

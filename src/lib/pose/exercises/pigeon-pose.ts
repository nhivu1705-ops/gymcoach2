import type { ExerciseConfig } from "./types";

// Chim bồ câu: đo gối chân trước (agg min). Chưa kiểm chứng bằng video thật.
export const PIGEON_POSE: ExerciseConfig = {
  id: "pigeon-pose",
  name: "Pigeon pose",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 60,
    max: 110,
    hint: "Gập chân trước khoảng 90°, chân sau duỗi thẳng.",
    tooHighCue: "Gập gối trước quá nhiều",
    highlight: ["knee"],
  },
  faults: [],
};

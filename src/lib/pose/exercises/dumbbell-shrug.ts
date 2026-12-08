import type { ExerciseConfig } from "./types";

// Nhún vai: camera không đo được độ nâng vai, chỉ kiểm tra tay thẳng sát thân. Chưa kiểm chứng bằng video thật.
export const DUMBBELL_SHRUG: ExerciseConfig = {
  id: "dumbbell-shrug",
  name: "Dumbbell shrug",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["hip", "shoulder", "elbow"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 0,
    max: 35,
    hint: "Tay thẳng sát thân, nhún vai lên.",
    tooHighCue: "Tay không sát thân",
    highlight: ["elbow"],
  },
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Nâng chân nằm sấp trên ghế: giữ thân thẳng để đếm giây. Chưa kiểm chứng bằng video thật.
export const REVERSE_HYPER: ExerciseConfig = {
  id: "reverse-hyper",
  name: "Reverse hyper",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 150,
    max: 180,
    hint: "Nằm sấp trên ghế, nâng chân giữ thân thẳng.",
    tooHighCue: "Thân bị gập",
    highlight: ["hip"],
  },
  faults: [],
};

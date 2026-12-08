import type { ExerciseConfig } from "./types";

// Nâng tay hình chữ Y: giữ tư thế nâng để đếm giây. Chưa kiểm chứng bằng video thật.
export const PRONE_Y_RAISE: ExerciseConfig = {
  id: "prone-y-raise",
  name: "Prone Y raise",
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
    min: 120,
    max: 160,
    hint: "Nâng tay hình chữ Y khi nằm sấp, giữ thân thẳng.",
    tooHighCue: "Tay nâng quá thấp",
    highlight: ["shoulder"],
  },
  faults: [],
};

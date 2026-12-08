import type { ExerciseConfig } from "./types";

// Chim chó: giữ thân thẳng khi nâng tay và chân đối diện. Chưa kiểm chứng bằng video thật.
export const BIRD_DOG: ExerciseConfig = {
  id: "bird-dog",
  name: "Bird dog",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: -10,
    max: 15,
    hint: "Giữ lưng thẳng ngang, không võng hoặc hếch hông.",
    tooHighCue: "Lưng bị võng hoặc hếch",
    highlight: ["hip"],
  },
  faults: [],
};

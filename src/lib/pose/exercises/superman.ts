import type { ExerciseConfig } from "./types";

// Siêu nhân: nằm sấp, nâng tay và chân khỏi sàn. Camera chỉ kiểm tra thân giữ thẳng khi nâng,
// không đo được độ cao của tay và chân. Chưa kiểm chứng bằng video thật.
export const SUPERMAN: ExerciseConfig = {
  id: "superman",
  name: "Superman",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "ankle"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 150,
    max: 180,
    hint: "Nằm sấp, nâng tay và chân khỏi sàn, giữ thân thẳng.",
    tooHighCue: "Nâng quá cao, giữ thân thẳng",
    highlight: ["hip"],
  },
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Mèo bò: giữ tư thế lưng tròn để đếm giây. Chưa kiểm chứng bằng video thật.
export const CAT_COW: ExerciseConfig = {
  id: "cat-cow",
  name: "Cat-cow",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 5,
    max: 40,
    hint: "Lưng tròn lên như mèo, hông và vai giữ thẳng hàng.",
    tooHighCue: "Lưng cong quá nhiều",
    highlight: ["hip"],
  },
  faults: [],
};

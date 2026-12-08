import type { ExerciseConfig } from "./types";

// Đi bộ nhanh: camera chỉ kiểm tra tư thế đứng thẳng khi đi, không đếm bước. Chưa kiểm chứng bằng video thật.
export const BRISK_WALK: ExerciseConfig = {
  id: "brisk-walk",
  name: "Brisk walk",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 0,
    max: 15,
    hint: "Đi thẳng lưng, không nghiêng người về trước.",
    tooHighCue: "Thân nghiêng quá nhiều",
    highlight: ["hip"],
  },
  faults: [],
};

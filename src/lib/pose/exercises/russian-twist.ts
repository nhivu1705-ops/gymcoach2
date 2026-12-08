import type { ExerciseConfig } from "./types";

// Xoay thân nga: đo độ ngả thân, không đo được xoay. Chưa kiểm chứng bằng video thật.
export const RUSSIAN_TWIST: ExerciseConfig = {
  id: "russian-twist",
  name: "Russian twist",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 25,
    max: 60,
    hint: "Ngả thân ra sau khoảng 45°, giữ lưng thẳng.",
    tooHighCue: "Ngả thân quá sâu",
    highlight: ["hip"],
  },
  faults: [],
};

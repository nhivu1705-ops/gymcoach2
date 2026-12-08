import type { ExerciseConfig } from "./types";

// Nhón gót: đếm giây giữ gót nhấc khỏi sàn, không đếm rep. Chưa kiểm chứng bằng video thật.
export const CALF_RAISE: ExerciseConfig = {
  id: "calf-raise",
  name: "Calf raise",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["ankle", "knee", "hip"],
  metrics: {
    primary: { kind: "heelLift", agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 0.06,
    max: 1.0,
    hint: "Nhón gót lên cao rồi giữ.",
    tooHighCue: "Hạ gót xuống chậm",
    highlight: ["ankle"],
  },
  faults: [],
};

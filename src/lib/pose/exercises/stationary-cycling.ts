import type { ExerciseConfig } from "./types";

// Đạp xe tại chỗ: đo gối khi đạp, không đếm vòng đạp. Chưa kiểm chứng bằng video thật.
export const STATIONARY_CYCLING: ExerciseConfig = {
  id: "stationary-cycling",
  name: "Stationary cycling",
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
    max: 150,
    hint: "Đạp đều, gối không khoá khi duỗi hết.",
    tooHighCue: "Gối khoá hoặc gập quá",
    highlight: ["knee"],
  },
  faults: [],
};

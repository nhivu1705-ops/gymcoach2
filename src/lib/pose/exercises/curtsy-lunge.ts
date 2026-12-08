import type { ExerciseConfig } from "./types";

// Lunge chéo chân ra sau: đo gối chân trước (agg min). Chưa kiểm chứng bằng video thật.
export const CURTSY_LUNGE: ExerciseConfig = {
  id: "curtsy-lunge",
  name: "Curtsy lunge",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 110,
  ascendAbove: 160,
  goalAngle: 90,
  faults: [],
};

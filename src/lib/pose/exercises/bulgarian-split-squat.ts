import type { ExerciseConfig } from "./types";

// Squat chân sau trên ghế: đo gối chân trước (agg min). Chưa kiểm chứng bằng video thật.
export const BULGARIAN_SPLIT_SQUAT: ExerciseConfig = {
  id: "bulgarian-split-squat",
  name: "Bulgarian split squat",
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

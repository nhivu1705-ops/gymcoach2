import type { ExerciseConfig } from "./types";

// Bước lunge sang ngang: đo gối chân đang gập (agg min). Chưa kiểm chứng bằng video thật.
export const LATERAL_LUNGE: ExerciseConfig = {
  id: "lateral-lunge",
  name: "Lateral lunge",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 120,
  ascendAbove: 160,
  goalAngle: 95,
  faults: [],
};

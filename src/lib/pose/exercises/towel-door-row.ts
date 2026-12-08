import type { ExerciseConfig } from "./types";

// Kéo người bằng khăn và cửa: đo khuỷu khi kéo người về sau. Chưa kiểm chứng bằng video thật.
export const TOWEL_DOOR_ROW: ExerciseConfig = {
  id: "towel-door-row",
  name: "Towel door row",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "min" },
  },
  descendBelow: 110,
  ascendAbove: 160,
  goalAngle: 85,
  faults: [],
};

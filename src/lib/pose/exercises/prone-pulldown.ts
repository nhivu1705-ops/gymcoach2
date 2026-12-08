import type { ExerciseConfig } from "./types";

// Kéo khuỷu khi nằm sấp: đo khuỷu khi kéo về phía hông. Chưa kiểm chứng bằng video thật.
export const PRONE_PULLDOWN: ExerciseConfig = {
  id: "prone-pulldown",
  name: "Prone pulldown",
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

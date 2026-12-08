import type { ExerciseConfig } from "./types";

// Chống người bằng cẳng tay: đo khuỷu khi giữ tư thế. Chưa kiểm chứng bằng video thật.
export const BODY_UP: ExerciseConfig = {
  id: "body-up",
  name: "Body up",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 70,
    max: 110,
    hint: "Chống cẳng tay, khuỷu nằm dưới vai.",
    tooHighCue: "Khuỷu xa vai quá",
    highlight: ["elbow"],
  },
  faults: [],
};

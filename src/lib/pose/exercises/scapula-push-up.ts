import type { ExerciseConfig } from "./types";

// Chống đẩy đẩy xương bả vai: giữ tay thẳng để đếm giây; chuyển động xương bả vai camera không đo. Chưa kiểm chứng bằng video thật.
export const SCAPULA_PUSH_UP_HOLD: ExerciseConfig = {
  id: "scapula-push-up",
  name: "Scapula push-up",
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
    min: 160,
    max: 180,
    hint: "Giữ tay thẳng, chỉ đẩy xương bả vai.",
    tooHighCue: "Khuỷu gập",
    highlight: ["elbow"],
  },
  faults: [],
};

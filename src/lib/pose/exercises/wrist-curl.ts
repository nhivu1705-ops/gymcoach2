import type { ExerciseConfig } from "./types";

// Cuốn cổ tay: camera khó thấy cổ tay nên chỉ đo khuỷu giữ 90°. Chưa kiểm chứng bằng video thật.
export const WRIST_CURL: ExerciseConfig = {
  id: "wrist-curl",
  name: "Wrist curl",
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
    min: 80,
    max: 100,
    hint: "Tay tựa đùi, khuỷu gập khoảng 90°.",
    tooHighCue: "Khuỷu lệch khỏi tư thế",
    highlight: ["elbow"],
  },
  faults: [],
};

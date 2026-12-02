import type { ExerciseConfig } from "./types";

// Nâng hông (glute bridge): nằm ngửa, nâng hông lên. Góc tại hông (vai-hông-gối) nhỏ dần khi nâng.
// Ngưỡng chưa kiểm chứng bằng video thật, cần kiểm tra và chỉnh sau.
export const GLUTE_BRIDGE: ExerciseConfig = {
  id: "glute-bridge",
  name: "Nâng hông",
  breathing: "Thở ra khi nâng hông · Hít vào khi hạ xuống",
  avoidForInjuries: [],
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "mean" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 125,
  faults: [],
};

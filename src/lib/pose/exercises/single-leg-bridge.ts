import type { ExerciseConfig } from "./types";

// Nâng hông một chân: cùng khuôn với nâng hông hai chân. Chỉ đo chân đang nâng (bên thấy rõ).
// Ngưỡng chưa kiểm chứng bằng video thật.
export const SINGLE_LEG_BRIDGE: ExerciseConfig = {
  id: "single-leg-bridge",
  name: "Nâng hông một chân",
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

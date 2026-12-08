import type { ExerciseConfig } from "./types";

// Hip thrust: lưng tựa ghế, nâng hông. Góc vai-hông-gối giảm khi nâng, cùng khuôn nâng hông.
// Ngưỡng chưa kiểm chứng bằng video thật; bài có tạ nên không chấm lỗi.
export const HIP_THRUST: ExerciseConfig = {
  id: "hip-thrust",
  name: "Hip thrust",
  breathing: "Thở ra khi nâng hông · Hít vào khi hạ xuống",
  avoidForInjuries: ["lowerBack"],
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "mean" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 125,
  faults: [],
};

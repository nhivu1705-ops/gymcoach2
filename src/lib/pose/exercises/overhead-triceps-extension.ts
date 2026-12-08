import type { ExerciseConfig } from "./types";

// Duỗi tay sau qua đầu: tạ phía sau đầu khuỷu gập ~40°, đẩy lên thẳng ~170°. Đảo góc (180° − góc)
// để tư thế nghỉ lớn và tư thế duỗi nhỏ. Ngưỡng chưa kiểm chứng bằng video thật.
export const OVERHEAD_TRICEPS_EXTENSION: ExerciseConfig = {
  id: "overhead-triceps-extension",
  name: "Duỗi tay sau qua đầu",
  breathing: "Thở ra khi duỗi lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["shoulder"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean", invert: true },
  },
  descendBelow: 80,
  ascendAbove: 120,
  goalAngle: 25,
  faults: [],
};

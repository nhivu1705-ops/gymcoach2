import type { ExerciseConfig } from "./types";

// Đẩy cáp tay sau: khuỷu gập ~90° khi bắt đầu, duỗi gần thẳng khi đẩy xuống. Đảo góc (180° − góc)
// để tư thế nghỉ lớn và tư thế duỗi nhỏ. Ngưỡng chưa kiểm chứng bằng video thật.
export const TRICEPS_PUSHDOWN: ExerciseConfig = {
  id: "triceps-pushdown",
  name: "Đẩy cáp tay sau",
  breathing: "Thở ra khi đẩy xuống · Hít vào khi thả lên",
  avoidForInjuries: ["wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean", invert: true },
  },
  descendBelow: 60,
  ascendAbove: 80,
  goalAngle: 25,
  faults: [],
};

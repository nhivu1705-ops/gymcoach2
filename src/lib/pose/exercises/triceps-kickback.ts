import type { ExerciseConfig } from "./types";

// Duỗi cơ tam đầu với tạ đơn: đảo góc khuỷu để khuỷu duỗi thẳng cho giá trị nhỏ. Chưa kiểm chứng bằng video thật.
export const TRICEPS_KICKBACK: ExerciseConfig = {
  id: "triceps-kickback",
  name: "Dumbbell triceps kickback",
  breathing: "Hít vào khi hạ tạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean", invert: true },
  },
  descendBelow: 40,
  ascendAbove: 80,
  goalAngle: 25,
  faults: [],
};

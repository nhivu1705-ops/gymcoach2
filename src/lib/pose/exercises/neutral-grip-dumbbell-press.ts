import type { ExerciseConfig } from "./types";

// Đẩy tạ đơn cầm lòng bàn tay đối nhau: cùng ngưỡng khuỷu với đẩy tạ thường. Chưa kiểm chứng bằng video thật.
export const NEUTRAL_GRIP_DUMBBELL_PRESS: ExerciseConfig = {
  id: "neutral-grip-dumbbell-press",
  name: "Neutral-grip dumbbell press",
  breathing: "Hít vào khi hạ tạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 100,
  ascendAbove: 150,
  goalAngle: 90,
  faults: [],
};

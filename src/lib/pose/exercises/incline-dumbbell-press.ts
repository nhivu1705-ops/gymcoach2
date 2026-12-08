import type { ExerciseConfig } from "./types";

// Đẩy tạ đơn trên ghế nghiêng: góc khuỷu nhỏ nhất ở đáy (khoảng 90°). Chưa kiểm chứng bằng video thật.
export const INCLINE_DUMBBELL_PRESS: ExerciseConfig = {
  id: "incline-dumbbell-press",
  name: "Incline dumbbell press",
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

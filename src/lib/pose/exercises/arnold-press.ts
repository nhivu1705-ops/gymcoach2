import type { ExerciseConfig } from "./types";

// Đẩy tạ kiểu Arnold: khuỷu xuống khoảng 90° ở đáy rồi duỗi lên. Chưa kiểm chứng bằng video thật.
export const ARNOLD_PRESS: ExerciseConfig = {
  id: "arnold-press",
  name: "Arnold press",
  breathing: "Hít vào khi hạ tạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 100,
  ascendAbove: 155,
  goalAngle: 90,
  faults: [],
};

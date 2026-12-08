import type { ExerciseConfig } from "./types";

// Đẩy ngực tạ đòn: nằm ghế, khuỷu ~95° khi hạ tạ chạm ngực, gần duỗi ~155° khi đẩy. Cùng khuôn chống đẩy.
// Chưa có lỗi form vì chưa kiểm chứng được độ rộng khuỷu; chỉ đếm rep theo độ gập khuỷu. Chưa kiểm chứng bằng video.
export const BENCH_PRESS: ExerciseConfig = {
  id: "bench-press",
  name: "Đẩy ngực tạ đòn",
  breathing: "Hít vào khi hạ tạ · Thở ra khi đẩy lên",
  avoidForInjuries: ["shoulder", "wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 140,
  ascendAbove: 155,
  goalAngle: 95,
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Kéo tạ đơn cúi người: đếm rep theo góc khuỷu (vai-khuỷu-cổ tay), cùng ngưỡng cuốn tay trước.
// Chưa có lỗi form vì chưa kiểm chứng được cách đo thân trong tư thế cúi; bài chỉ đếm rep chuẩn theo độ gập.
export const DUMBBELL_ROW: ExerciseConfig = {
  id: "dumbbell-row",
  name: "Kéo tạ đơn",
  breathing: "Thở ra khi kéo lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["lowerBack"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 130,
  ascendAbove: 150,
  goalAngle: 60,
  faults: [],
};

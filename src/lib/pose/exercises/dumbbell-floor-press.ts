import type { ExerciseConfig } from "./types";

// Đẩy ngực tạ đơn nằm sàn: khuỷu chạm sàn ở đáy (~90°). Đẩy lên khi khuỷu gần duỗi (~155°).
// Chưa có lỗi form vì chưa kiểm chứng bằng video thật; bài chỉ đếm rep chuẩn theo độ gập khuỷu.
export const DUMBBELL_FLOOR_PRESS: ExerciseConfig = {
  id: "dumbbell-floor-press",
  name: "Đẩy ngực tạ đơn nằm sàn",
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

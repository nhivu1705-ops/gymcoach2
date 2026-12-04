import type { ExerciseConfig } from "./types";

// Chống tay sau ghế: đo khuỷu như push-up. Chạm sâu khi khuỷu gập dưới ~100°, đứng lên trên ~155°.
// Không có lỗi form riêng cho bài này (chưa có cách đo đáng tin cậy bằng camera). CHƯA kiểm chứng bằng video.
export const TRICEP_DIP: ExerciseConfig = {
  id: "tricep-dip",
  name: "Tricep dip",
  breathing: "Hít vào khi hạ người · Thở ra khi đẩy lên",
  avoidForInjuries: ["wrist", "shoulder"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 130,
  ascendAbove: 155,
  goalAngle: 100,
  faults: [],
};

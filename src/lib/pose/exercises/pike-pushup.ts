import type { ExerciseConfig } from "./types";

// Chống đẩy gập hông: đo khuỷu như chống đẩy thường, nhưng hạ đầu sâu hơn (khuỷu chạm ~90°).
// Chưa có lỗi form riêng cho hông vì tư thế chổng mông vốn khác đường thẳng. CHƯA kiểm chứng bằng video.
export const PIKE_PUSHUP: ExerciseConfig = {
  id: "pike-pushup",
  name: "Pike push-up",
  breathing: "Hít vào khi hạ đầu · Thở ra khi đẩy lên",
  avoidForInjuries: ["wrist", "shoulder"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 130,
  ascendAbove: 155,
  goalAngle: 95,
  faults: [],
};

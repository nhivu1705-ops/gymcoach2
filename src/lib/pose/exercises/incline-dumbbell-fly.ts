import type { ExerciseConfig } from "./types";

// Dang tay trên ghế nghiêng: cùng cách đo góc với dang tay nằm ngang. Chưa kiểm chứng bằng video thật.
export const INCLINE_DUMBBELL_FLY: ExerciseConfig = {
  id: "incline-dumbbell-fly",
  name: "Incline dumbbell fly",
  breathing: "Hít vào khi hạ tạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "hip", "elbow"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "mean" },
  },
  descendBelow: 115,
  ascendAbove: 160,
  goalAngle: 95,
  faults: [],
};

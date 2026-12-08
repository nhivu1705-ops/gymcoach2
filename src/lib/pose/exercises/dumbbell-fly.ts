import type { ExerciseConfig } from "./types";

// Dang tay nằm với tạ đơn: đo góc hông–vai–khuỷu, khi dang ngang vai khoảng 90°. Chưa kiểm chứng bằng video thật.
export const DUMBBELL_FLY: ExerciseConfig = {
  id: "dumbbell-fly",
  name: "Dumbbell fly",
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

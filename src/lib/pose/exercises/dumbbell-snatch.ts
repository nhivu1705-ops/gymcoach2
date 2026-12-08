import type { ExerciseConfig } from "./types";

// Nhấc tạ đơn một tay lên đầu: đảo góc để tay đưa lên đầu cho giá trị nhỏ. Chưa kiểm chứng bằng video thật.
export const DUMBBELL_SNATCH: ExerciseConfig = {
  id: "dumbbell-snatch",
  name: "Dumbbell snatch",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["hip", "shoulder", "elbow"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "mean", invert: true },
  },
  descendBelow: 60,
  ascendAbove: 150,
  goalAngle: 25,
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Dang tay cúi người: đảo góc hông–vai–khuỷu để tay dang ngang vai cho giá trị nhỏ. Chưa kiểm chứng bằng video thật.
export const REAR_DELT_FLY: ExerciseConfig = {
  id: "rear-delt-fly",
  name: "Bent-over rear delt fly",
  breathing: "Hít vào khi hạ tạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "hip", "elbow"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "mean", invert: true },
  },
  descendBelow: 120,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [],
};

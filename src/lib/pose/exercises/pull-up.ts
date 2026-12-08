import type { ExerciseConfig } from "./types";

// Xà đơn: treo tay thẳng ~165°, kéo lên khi khuỷu gập dưới ~80°. Đủ độ cao khi khuỷu chạm mức sâu.
// Chưa đo lỗi đu người vì chưa kiểm chứng được. Ngưỡng chưa kiểm chứng bằng video thật.
export const PULL_UP: ExerciseConfig = {
  id: "pull-up",
  name: "Xà đơn",
  breathing: "Thở ra khi kéo lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["shoulder", "wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 140,
  ascendAbove: 160,
  goalAngle: 80,
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Kéo tạ đơn lên ngang ngực: khuỷu cao nhất cho góc nhỏ nhất. Chưa kiểm chứng bằng video thật.
export const UPRIGHT_ROW: ExerciseConfig = {
  id: "upright-row",
  name: "Dumbbell upright row",
  breathing: "Hít vào khi hạ tạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 120,
  ascendAbove: 150,
  goalAngle: 80,
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Con lăn bụng: đảo góc hông để duỗi người (lăn ra xa) cho giá trị nhỏ. Chưa kiểm chứng bằng video thật.
export const ABS_WHEEL: ExerciseConfig = {
  id: "ab-wheel",
  name: "Ab wheel",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "mean", invert: true },
  },
  descendBelow: 40,
  ascendAbove: 90,
  goalAngle: 20,
  faults: [],
};

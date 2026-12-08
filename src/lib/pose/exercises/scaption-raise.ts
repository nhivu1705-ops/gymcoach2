import type { ExerciseConfig } from "./types";

// Nâng tạ đơn chéo trước: đảo góc để tay nâng lên cho giá trị nhỏ. Chưa kiểm chứng bằng video thật.
export const SCAPTION_RAISE: ExerciseConfig = {
  id: "scaption-raise",
  name: "Scaption raise",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["hip", "shoulder", "elbow"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "mean", invert: true },
  },
  descendBelow: 120,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [],
};

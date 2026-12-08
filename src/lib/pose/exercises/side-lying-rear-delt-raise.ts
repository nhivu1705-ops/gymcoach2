import type { ExerciseConfig } from "./types";

// Nâng tay sau khi nằm nghiêng: đảo góc để tay nâng lên cho giá trị nhỏ. Chưa kiểm chứng bằng video thật.
export const SIDE_LYING_REAR_DELT_RAISE: ExerciseConfig = {
  id: "side-lying-rear-delt-raise",
  name: "Side-lying rear delt raise",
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

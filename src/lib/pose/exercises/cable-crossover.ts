import type { ExerciseConfig } from "./types";

// Ép ngực cáp: đo góc hông–vai–khuỷu, đến khi hai tay gặp trước ngực thì góc nhỏ. Chưa kiểm chứng bằng video thật.
export const CABLE_CROSSOVER: ExerciseConfig = {
  id: "cable-crossover",
  name: "Cable crossover",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["hip", "shoulder", "elbow"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "mean" },
  },
  descendBelow: 70,
  ascendAbove: 110,
  goalAngle: 45,
  faults: [],
};

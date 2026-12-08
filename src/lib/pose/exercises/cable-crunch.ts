import type { ExerciseConfig } from "./types";

// Gập bụng cáp: đo góc thân–đùi khi cuộn bụng xuống. Chưa kiểm chứng bằng video thật.
export const CABLE_CRUNCH: ExerciseConfig = {
  id: "cable-crunch",
  name: "Cable crunch",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "min" },
  },
  descendBelow: 110,
  ascendAbove: 150,
  goalAngle: 90,
  faults: [],
};

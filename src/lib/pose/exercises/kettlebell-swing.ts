import type { ExerciseConfig } from "./types";

// Vung ấm tạ: đo góc hông ở đáy gập (hông gập tạo lực). Chưa đo được tay có giữ thẳng không. Chưa kiểm chứng bằng video thật.
export const KETTLEBELL_SWING: ExerciseConfig = {
  id: "kettlebell-swing",
  name: "Kettlebell swing",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "min" },
  },
  descendBelow: 110,
  ascendAbove: 160,
  goalAngle: 90,
  faults: [],
};

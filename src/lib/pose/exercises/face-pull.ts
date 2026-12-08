import type { ExerciseConfig } from "./types";

// Kéo mặt với cáp: khuỷu gập sâu khi kéo về phía mặt. Chưa kiểm chứng bằng video thật.
export const FACE_PULL: ExerciseConfig = {
  id: "face-pull",
  name: "Face pull",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 110,
  ascendAbove: 155,
  goalAngle: 75,
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Kéo tạ đơn qua đầu nằm ngửa: đo góc hông–vai–khuỷu khi tạ đưa ra sau đầu. Chưa kiểm chứng bằng video thật.
export const DUMBBELL_PULLOVER: ExerciseConfig = {
  id: "dumbbell-pullover",
  name: "Dumbbell pullover",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["hip", "shoulder", "elbow"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "mean" },
  },
  descendBelow: 120,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [],
};

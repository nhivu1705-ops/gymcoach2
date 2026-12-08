import type { ExerciseConfig } from "./types";

// Cuốn tạ nằm sấp trên ghế nghiêng: đo khuỷu khi cuốn tạ lên. Chưa kiểm chứng bằng video thật.
export const SPIDER_CURL: ExerciseConfig = {
  id: "spider-curl",
  name: "Spider curl",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "min" },
  },
  descendBelow: 80,
  ascendAbove: 150,
  goalAngle: 50,
  faults: [],
};

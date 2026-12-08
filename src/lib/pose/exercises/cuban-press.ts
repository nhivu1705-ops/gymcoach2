import type { ExerciseConfig } from "./types";

// Đẩy tạ theo kiểu xoay vai: khuỷu gập 90° ở đáy rồi đẩy lên. Chưa kiểm chứng bằng video thật.
export const CUBAN_PRESS: ExerciseConfig = {
  id: "cuban-press",
  name: "Cuban press",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 110,
  ascendAbove: 155,
  goalAngle: 85,
  faults: [],
};

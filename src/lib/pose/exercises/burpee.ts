import type { ExerciseConfig } from "./types";

// Burpee: chỉ đếm phần squat (gối xuống dưới 110°). Các bước plank và nhảy không đo được chắc từ khung 2D. Chưa kiểm chứng bằng video thật.
export const BURPEE: ExerciseConfig = {
  id: "burpee",
  name: "Burpee",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 110,
  ascendAbove: 160,
  goalAngle: 95,
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Gập bụng nằm: góc vai-hông-gối ≈ 100° khi nằm, ≈ 60° khi cuộn lên.
// Bắt đầu rep khi dưới 80°, kết thúc khi trên 100°, đạt đủ khi ≤ 70°.
// Chưa có lỗi form riêng (kéo cổ chưa đo được đáng tin cậy). CHƯA kiểm chứng bằng video.
export const CRUNCH: ExerciseConfig = {
  id: "crunch",
  name: "Crunch",
  breathing: "Thở ra khi cuộn lên · Hít vào khi nằm xuống",
  avoidForInjuries: ["lowerBack"],
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "mean" },
  },
  descendBelow: 80,
  ascendAbove: 100,
  goalAngle: 70,
  faults: [],
};

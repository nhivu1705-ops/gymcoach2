import type { ExerciseConfig } from "./types";

// Dead bug: nằm ngửa, duỗi tay và chân đối diện. Góc hông (vai–hông–gối) lấy bên gập nhất để đếm:
// gập dưới 110° là đã kéo gối về, duỗi trên 150° là hoàn tất một lần.
// Chưa đo được độ cong lưng từ khung xương 2D, nên chỉ kiểm tra tay và chân. Chưa kiểm chứng bằng video thật.
export const DEAD_BUG: ExerciseConfig = {
  id: "dead-bug",
  name: "Dead bug",
  breathing: "Thở ra khi duỗi · Hít vào khi kéo gối về",
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "min" },
  },
  descendBelow: 110,
  ascendAbove: 150,
  goalAngle: 100,
  faults: [],
};

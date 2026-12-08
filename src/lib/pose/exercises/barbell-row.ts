import type { ExerciseConfig } from "./types";

// Gập người kéo tạ đòn: cúi thân, kéo tạ về bụng. Đếm rep theo khuỷu như kéo tạ đơn.
// Thân lắc quá 35° từ phương ngang bị coi là đà lỗi nhẹ; chưa đo chính xác vì tư thế cúi. Chưa kiểm chứng bằng video.
export const BARBELL_ROW: ExerciseConfig = {
  id: "barbell-row",
  name: "Gập người kéo tạ đòn",
  breathing: "Thở ra khi kéo lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["lowerBack"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 130,
  ascendAbove: 150,
  goalAngle: 60,
  faults: [],
};

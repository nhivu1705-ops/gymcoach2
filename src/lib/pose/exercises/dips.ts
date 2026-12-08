import type { ExerciseConfig } from "./types";

// Dip xà kép: khuỷu gập ~90° khi hạ người, duỗi gần thẳng khi đẩy lên. Cùng khuôn nhúng ghế.
// Ngưỡng chưa kiểm chứng bằng video thật; thân nghiêng về trước quá 35° là lỗi nhẹ.
export const DIPS: ExerciseConfig = {
  id: "dips",
  name: "Dip xà kép",
  breathing: "Hít vào khi hạ người · Thở ra khi đẩy lên",
  avoidForInjuries: ["shoulder", "wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
  },
  descendBelow: 140,
  ascendAbove: 155,
  goalAngle: 95,
  faults: [],
};

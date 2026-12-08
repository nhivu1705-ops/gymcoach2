import type { ExerciseConfig } from "./types";

// Kéo tạ đơn nằm sấp trên ghế nghiêng: khuỷu gập sâu khi kéo tạ lên. Chưa kiểm chứng bằng video thật.
export const CHEST_SUPPORTED_ROW: ExerciseConfig = {
  id: "chest-supported-row",
  name: "Chest-supported row",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "min" },
  },
  descendBelow: 110,
  ascendAbove: 160,
  goalAngle: 80,
  faults: [],
};

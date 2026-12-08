import type { ExerciseConfig } from "./types";

// Kéo cáp ngồi: khuỷu duỗi ~150° khi thả, gập ~60° khi kéo tay về bụng. Cùng ngưỡng với kéo tạ đơn.
// Thân lắc quá 25° là lỗi nhẹ. Ngưỡng chưa kiểm chứng bằng video thật.
export const SEATED_CABLE_ROW: ExerciseConfig = {
  id: "seated-cable-row",
  name: "Kéo cáp ngồi",
  breathing: "Thở ra khi kéo về · Hít vào khi thả ra",
  avoidForInjuries: ["lowerBack", "shoulder"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    lean: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 130,
  ascendAbove: 150,
  goalAngle: 60,
  faults: [
    { id: "lean", label: "Lắc người", severity: "minor", metric: "lean", when: "above", threshold: 25, highlight: ["shoulder", "hip"], cue: "Giữ lưng thẳng, không lắc người" },
  ],
};

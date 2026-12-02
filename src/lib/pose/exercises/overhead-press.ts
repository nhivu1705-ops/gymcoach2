import type { ExerciseConfig } from "./types";

// Đẩy vai qua đầu: góc khuỷu xuống < 95° (bắt đầu từ vai), đẩy thẳng tay > 155°.
// Lỗi: ưỡn lưng quá 15° so với phương thẳng đứng.
export const OVERHEAD_PRESS: ExerciseConfig = {
  id: "overhead-press",
  name: "Đẩy vai",
  breathing: "Thở ra khi đẩy lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["shoulder", "wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    lean: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 120,
  ascendAbove: 155,
  goalAngle: 95,
  faults: [
    { id: "arch", label: "Ưỡn lưng quá mức", severity: "major", metric: "lean", when: "above", threshold: 15, highlight: ["hip"], cue: "Siết bụng, đừng ưỡn lưng khi đẩy" },
  ],
};

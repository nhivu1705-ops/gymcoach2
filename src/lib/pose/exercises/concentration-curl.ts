import type { ExerciseConfig } from "./types";

// Cuốn tập trung: ngồi, khuỷu tì đùi nên hạn chế vung. Ngưỡng góc như cuốn tay trước.
// Lỗi nặng: khuỷu nhấc khỏi đùi (vung) quá 30°. Chưa kiểm chứng bằng video thật.
export const CONCENTRATION_CURL: ExerciseConfig = {
  id: "concentration-curl",
  name: "Cuốn tập trung",
  breathing: "Thở ra khi cuốn lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    swing: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "max" },
  },
  descendBelow: 130,
  ascendAbove: 150,
  goalAngle: 50,
  faults: [
    { id: "swing", label: "Khuỷu nhấc khỏi đùi", severity: "major", metric: "swing", when: "above", threshold: 30, highlight: ["elbow"], cue: "Giữ khuỷu tì chắc vào đùi" },
  ],
};

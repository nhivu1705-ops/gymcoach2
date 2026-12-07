import type { ExerciseConfig } from "./types";

// Cuốn búa: cùng khuôn cuốn tay trước, cầm tạ tư thế trung tính. Ngưỡng góc như cuốn tay trước.
// Lỗi nặng: khuỷu vung ra trước quá 35°. Chưa kiểm chứng bằng video thật.
export const HAMMER_CURL: ExerciseConfig = {
  id: "hammer-curl",
  name: "Cuốn búa",
  breathing: "Thở ra khi cuốn lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    swing: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "max" },
  },
  descendBelow: 130,
  ascendAbove: 150,
  goalAngle: 50,
  faults: [
    { id: "swing", label: "Khuỷu vung ra trước", severity: "major", metric: "swing", when: "above", threshold: 35, highlight: ["elbow"], cue: "Giữ khuỷu sát thân, đừng vung tay" },
  ],
};

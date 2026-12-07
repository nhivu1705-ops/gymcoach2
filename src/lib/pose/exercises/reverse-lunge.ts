import type { ExerciseConfig } from "./types";

// Lunge lùi: cùng khuôn với lunge, bước về sau. Góc gối trước chạm ~100° là đủ sâu.
// Thân nghiêng quá 35° là lỗi nặng. Ngưỡng chưa kiểm chứng bằng video thật.
export const REVERSE_LUNGE: ExerciseConfig = {
  id: "reverse-lunge",
  name: "Lunge lùi",
  breathing: "Hít vào khi lùi bước xuống · Thở ra khi đứng lên",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [
    { id: "torso", label: "Thân nghiêng quá nhiều", severity: "major", metric: "torso", when: "above", threshold: 35, highlight: ["shoulder", "hip"], cue: "Giữ thân thẳng, nhìn về phía trước" },
  ],
};

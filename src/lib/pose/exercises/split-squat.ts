import type { ExerciseConfig } from "./types";

// Split squat: tư thế tách chân cố định, chỉ gập gối trước. Góc gối trước chạm ~100° là đủ sâu.
// Thân nghiêng quá 35° là lỗi nặng. Ngưỡng chưa kiểm chứng bằng video thật.
export const SPLIT_SQUAT: ExerciseConfig = {
  id: "split-squat",
  name: "Split squat",
  breathing: "Hít vào khi hạ người · Thở ra khi đứng lên",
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
    { id: "torso", label: "Thân nghiêng quá nhiều", severity: "major", metric: "torso", when: "above", threshold: 35, highlight: ["shoulder", "hip"], cue: "Giữ thân thẳng, không nghiêng người" },
  ],
};

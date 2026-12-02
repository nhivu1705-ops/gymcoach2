import type { ExerciseConfig } from "./types";

// Lunge: góc gối trước (nhỏ nhất trong hai chân) chạm ~100° là đủ sâu.
// Thân nghiêng quá 35° so với phương thẳng đứng là lỗi nặng.
export const LUNGE: ExerciseConfig = {
  id: "lunge",
  name: "Lunge",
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
    {
      id: "torso",
      label: "Thân nghiêng quá nhiều",
      severity: "major",
      metric: "torso",
      when: "above",
      threshold: 35,
      highlight: ["shoulder", "hip"],
      cue: "Giữ thân thẳng, nhìn về phía trước",
    },
  ],
};

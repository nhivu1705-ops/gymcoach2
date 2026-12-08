import type { ExerciseConfig } from "./types";

// Squat Cossack: một chân gập, chân kia thẳng. Lấy góc gối nhỏ nhất (chân đang gập) để đếm,
// vì chân thẳng luôn gần 180° và sẽ làm trung bình sai. Chưa kiểm chứng bằng video thật.
export const COSSACK_SQUAT: ExerciseConfig = {
  id: "cossack-squat",
  name: "Cossack squat",
  breathing: "Hít vào khi xuống · Thở ra khi đứng lên",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
    heel: { kind: "heelLift", agg: "max" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 105,
  faults: [
    {
      id: "torso",
      label: "Lưng cúi quá nhiều",
      severity: "major",
      metric: "torso",
      when: "above",
      threshold: 50,
      highlight: ["shoulder", "hip"],
      cue: "Giữ ngực mở, lưng thẳng",
    },
    {
      id: "heel",
      label: "Gót nhấc khỏi sàn",
      severity: "major",
      metric: "heel",
      when: "above",
      threshold: 0.05,
      highlight: ["ankle"],
      cue: "Ép cả bàn chân xuống sàn",
    },
  ],
};

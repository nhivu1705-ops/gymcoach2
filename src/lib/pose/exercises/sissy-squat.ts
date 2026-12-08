import type { ExerciseConfig } from "./types";

// Squat nghiêng gối về trước: đo gối như squat, nhắc khi thân nghiêng quá nhiều. Chưa kiểm chứng bằng video thật.
export const SISSY_SQUAT: ExerciseConfig = {
  id: "sissy-squat",
  name: "Sissy squat",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 130,
  ascendAbove: 160,
  goalAngle: 90,
  faults: [
    { id: "torso", label: "Thân nghiêng quá nhiều", severity: "minor", metric: "torso", when: "above", threshold: 55, highlight: ["shoulder", "hip"], cue: "Giữ thân thẳng, ngả nhẹ ra sau" },
  ],
};

import type { ExerciseConfig } from "./types";

// Plank nghiêng: đo số giây giữ thân thẳng khi nằm nghiêng (vai-hông-cổ chân). Hông võng quá 15° là lỗi nặng,
// không tính giây. Chưa kiểm chứng bằng video thật.
export const SIDE_PLANK: ExerciseConfig = {
  id: "side-plank",
  name: "Plank nghiêng",
  breathing: "Thở đều, không nín thở",
  avoidForInjuries: ["shoulder"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "line", joints: ["shoulder", "hip", "ankle"], agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  faults: [
    { id: "sag", label: "Hông võng", severity: "major", metric: "primary", when: "above", threshold: 15, highlight: ["hip"], cue: "Nâng hông lên, giữ thân thẳng" },
  ],
};

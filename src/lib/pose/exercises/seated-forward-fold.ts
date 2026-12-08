import type { ExerciseConfig } from "./types";

// Gập người ngồi: ngồi duỗi chân, gập hông về trước. Góc vai-hông-gối khoảng 20°–70°.
// Gối gập quá 160° là lỗi nhẹ (cần duỗi gối). Ngưỡng chưa kiểm chứng bằng video thật.
export const SEATED_FORWARD_FOLD: ExerciseConfig = {
  id: "seated-forward-fold",
  name: "Gập người ngồi",
  breathing: "Thở ra khi cúi sâu hơn, thở đều khi giữ",
  avoidForInjuries: ["lowerBack"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "mean" },
    knee: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 20,
    max: 70,
    hint: "Ngồi duỗi thẳng chân, gập hông về trước, ngực hướng về đùi.",
    tooHighCue: "Cúi người sâu hơn",
    highlight: ["hip"],
  },
  faults: [
    { id: "kneeBend", label: "Gối cong", severity: "minor", metric: "knee", when: "below", threshold: 160, highlight: ["knee"], cue: "Duỗi thẳng gối" },
  ],
};

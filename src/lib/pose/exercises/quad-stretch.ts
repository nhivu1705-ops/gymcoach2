import type { ExerciseConfig } from "./types";

// Giãn cơ đùi trước: đứng một chân, kéo gót về mông. Góc hông-gối-cổ chân của chân gập khoảng 25°–70°.
// Thân ngả về sau quá 15° là lỗi nhẹ. Ngưỡng chưa kiểm chứng bằng video thật.
export const QUAD_STRETCH: ExerciseConfig = {
  id: "quad-stretch",
  name: "Giãn cơ đùi trước",
  breathing: "Thở đều, không nín thở",
  avoidForInjuries: ["knee"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 25,
    max: 70,
    hint: "Đứng một chân, gập gối kéo gót về sát mông, hai đùi sát nhau.",
    tooHighCue: "Kéo gót sát mông hơn",
    highlight: ["knee"],
  },
  faults: [
    { id: "torso", label: "Thân ngả về sau", severity: "minor", metric: "torso", when: "above", threshold: 15, highlight: ["shoulder", "hip"], cue: "Giữ thân thẳng, không ngả ra sau" },
  ],
};

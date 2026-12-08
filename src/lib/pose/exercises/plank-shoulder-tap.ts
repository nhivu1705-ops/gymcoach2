import type { ExerciseConfig } from "./types";

// Plank chạm vai: đếm giây giữ plank, không đếm lần chạm vai. Chưa kiểm chứng bằng video thật.
export const PLANK_SHOULDER_TAP: ExerciseConfig = {
  id: "plank-shoulder-tap",
  name: "Plank shoulder tap",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "line", joints: ["shoulder", "hip", "ankle"], agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 0,
    max: 15,
    hint: "Plank: giữ hông thẳng, vai và cổ chân thẳng hàng.",
    tooHighCue: "Hông bị lệch",
    highlight: ["hip"],
  },
  faults: [],
};

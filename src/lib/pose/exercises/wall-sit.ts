import type { ExerciseConfig } from "./types";

// Ngồi dựa tường: đếm GIÂY. Chỉ tính khi góc hông-gối-cổ chân trong 80°–105°.
// Đứng cao hơn 115° thì dừng đồng hồ, tô đỏ gối và nhắc hạ hông.
export const WALL_SIT: ExerciseConfig = {
  id: "wall-sit",
  name: "Ngồi dựa tường",
  breathing: "Thở đều, không nín thở",
  avoidForInjuries: ["knee"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 80,
    max: 105,
    hint: "Ngồi xuống tư thế: đùi song song sàn, lưng tựa tường.",
    tooHighCue: "Hạ hông thấp hơn",
    highlight: ["knee"],
  },
  faults: [
    { id: "high", label: "Đứng quá cao", severity: "major", metric: "primary", when: "above", threshold: 115, highlight: ["knee"], cue: "Hạ hông thấp hơn" },
  ],
};

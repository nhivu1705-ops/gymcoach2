import type { ExerciseConfig } from "./types";

// Tư thế em bé: quỳ, ngồi trên gót, hông hạ về gót. Góc vai-hông-gối khoảng 20°–70°.
// Hông nâng lên quá 70° là chưa đủ thả lỏng, nhắc hạ hông. Ngưỡng chưa kiểm chứng bằng video thật.
export const CHILD_POSE: ExerciseConfig = {
  id: "child-pose",
  name: "Tư thế em bé",
  breathing: "Thở chậm, thở ra khi thả lỏng lưng",
  avoidForInjuries: ["knee"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 20,
    max: 70,
    hint: "Quỳ, ngồi trên gót, cúi thân về trước, tay duỗi dài.",
    tooHighCue: "Hạ hông xuống gần gót",
    highlight: ["hip"],
  },
  faults: [],
};

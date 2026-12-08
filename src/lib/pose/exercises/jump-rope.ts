import type { ExerciseConfig } from "./types";

// Nhảy dây: camera chỉ kiểm tra tư thế đứng thẳng, không đếm lần nhảy. Chưa kiểm chứng bằng video thật.
export const JUMP_ROPE: ExerciseConfig = {
  id: "jump-rope",
  name: "Jump rope",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 0,
    max: 15,
    hint: "Đứng thẳng, giữ thân không nghiêng khi nhảy dây.",
    tooHighCue: "Thân nghiêng quá nhiều",
    highlight: ["hip"],
  },
  faults: [],
};

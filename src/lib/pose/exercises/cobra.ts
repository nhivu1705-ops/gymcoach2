import type { ExerciseConfig } from "./types";

// Rắn hổ mang: đếm giây giữ tư thế, chỉ kiểm tra hông và vai. Chưa kiểm chứng bằng video thật.
export const COBRA: ExerciseConfig = {
  id: "cobra",
  name: "Cobra",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "min" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: -35,
    max: -5,
    hint: "Chống tay, ngẩng ngực, hông giữ trên sàn.",
    tooHighCue: "Đẩy ngực lên quá nhiều",
    highlight: ["hip"],
  },
  faults: [],
};

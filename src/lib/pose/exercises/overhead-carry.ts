import type { ExerciseConfig } from "./types";

// Đi bộ giữ tạ đơn trên đầu một tay: đếm giây giữ tay thẳng trên đầu. Chưa kiểm chứng bằng video thật.
export const OVERHEAD_CARRY: ExerciseConfig = {
  id: "overhead-carry",
  name: "Overhead carry",
  mode: "hold",
  breathing: "Thở đều, không nín thở",
  requiredJoints: ["hip", "shoulder", "elbow"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "mean" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 150,
    max: 180,
    hint: "Giữ tạ trên đầu, tay thẳng.",
    tooHighCue: "Tay không thẳng khi giữ tạ",
    highlight: ["elbow"],
  },
  faults: [],
};

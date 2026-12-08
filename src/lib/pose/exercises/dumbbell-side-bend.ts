import type { ExerciseConfig } from "./types";

// Cúi nghiêng thân với tạ đơn: giữ tư thế nghiêng để đếm giây. Chưa kiểm chứng bằng video thật.
export const DUMBBELL_SIDE_BEND: ExerciseConfig = {
  id: "dumbbell-side-bend",
  name: "Dumbbell side bend",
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
    min: 20,
    max: 40,
    hint: "Nghiêng thân sang bên, hông giữ thẳng.",
    tooHighCue: "Nghiêng quá sâu",
    highlight: ["hip"],
  },
  faults: [],
};

import type { ExerciseConfig } from "./types";

// Đi bộ mang tạ: đếm giây đứng thẳng khi mang tạ, không đo bước đi. Chưa kiểm chứng bằng video thật.
export const FARMERS_CARRY: ExerciseConfig = {
  id: "farmers-carry",
  name: "Farmer's carry",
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
    hint: "Đứng thẳng, vai và hông không nghiêng khi đi.",
    tooHighCue: "Thân nghiêng khi mang tạ",
    highlight: ["shoulder"],
  },
  faults: [],
};

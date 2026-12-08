import type { ExerciseConfig } from "./types";

// Tam giác: hai chân thẳng, thân nghiêng sang bên. Giữ góc gối (chân trước và sau) từ 160° trở lên
// để đảm bảo chân duỗi thẳng; dưới ngưỡng này thì nhắc duỗi gối. Chưa kiểm chứng bằng video thật.
export const TRIANGLE_POSE: ExerciseConfig = {
  id: "triangle-pose",
  name: "Triangle pose",
  mode: "hold",
  breathing: "Thở đều, mở ngực và kéo dài thân",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 160,
    max: 180,
    hint: "Đứng rộng chân, xoay bàn chân trước, hai chân thẳng.",
    tooHighCue: "Duỗi gối, giữ hai chân thẳng",
    highlight: ["knee"],
  },
  faults: [],
};

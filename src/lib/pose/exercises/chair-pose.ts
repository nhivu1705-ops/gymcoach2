import type { ExerciseConfig } from "./types";

// Tư thế ghế: giữ như ngồi ghế vô hình, khuỷu gối gập khoảng 80°–110°. Đếm GIÂY như ngồi dựa tường.
// Thân nghiêng quá 45° là lỗi nặng. Ngưỡng suy từ wall-sit, chưa kiểm chứng bằng video thật.
export const CHAIR_POSE: ExerciseConfig = {
  id: "chair-pose",
  name: "Tư thế ghế",
  breathing: "Thở đều, không nín thở",
  avoidForInjuries: ["knee"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "mean" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 80,
    max: 110,
    hint: "Ngồi xuống như ghế: đùi gần song song sàn, gối không vượt mũi chân.",
    tooHighCue: "Hạ hông thấp hơn",
    highlight: ["knee"],
  },
  faults: [
    { id: "torso", label: "Thân nghiêng quá nhiều", severity: "major", metric: "torso", when: "above", threshold: 45, highlight: ["shoulder", "hip"], cue: "Giữ lưng thẳng, ngực mở" },
  ],
};

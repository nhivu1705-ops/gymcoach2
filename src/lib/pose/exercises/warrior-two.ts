import type { ExerciseConfig } from "./types";

// Chiến binh II: gối trước gập khoảng 80°–110° (khớp hông-gối-cổ chân của chân trước, bên nhỏ nhất).
// Thân nghiêng quá 20° là lỗi nặng. Chỉ đo gối và thân; chưa đo tay dang ngang. Chưa kiểm chứng bằng video.
export const WARRIOR_TWO: ExerciseConfig = {
  id: "warrior-two",
  name: "Chiến binh II",
  breathing: "Thở đều, không nín thở",
  avoidForInjuries: ["knee"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 80,
    max: 110,
    hint: "Bước rộng hai chân, gối trước gập khoảng 90°, thân thẳng đứng.",
    tooHighCue: "Hạ hông thấp hơn",
    highlight: ["knee"],
  },
  faults: [
    { id: "torso", label: "Thân nghiêng quá nhiều", severity: "major", metric: "torso", when: "above", threshold: 20, highlight: ["shoulder", "hip"], cue: "Giữ thân thẳng, không nghiêng người" },
  ],
};

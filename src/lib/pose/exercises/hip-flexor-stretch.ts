import type { ExerciseConfig } from "./types";

// Giãn cơ gập hông: tư thế lunge cố định, gối trước gập khoảng 80°–110°. Đẩy hông về trước, thân thẳng.
// Thân nghiêng quá 15° là lỗi nặng. Ngưỡng chưa kiểm chứng bằng video thật.
export const HIP_FLEXOR_STRETCH: ExerciseConfig = {
  id: "hip-flexor-stretch",
  name: "Giãn cơ gập hông",
  breathing: "Thở đều, thở ra khi đẩy hông về trước",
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
    hint: "Bước một chân ra trước, gối trước gập khoảng 90°, gối sau hạ xuống sàn.",
    tooHighCue: "Hạ hông thấp hơn",
    highlight: ["knee"],
  },
  faults: [
    { id: "torso", label: "Thân nghiêng về trước", severity: "major", metric: "torso", when: "above", threshold: 15, highlight: ["shoulder", "hip"], cue: "Đẩy hông về trước, giữ thân thẳng" },
  ],
};

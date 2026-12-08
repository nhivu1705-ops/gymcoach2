import type { ExerciseConfig } from "./types";

// Chó úp mặt: hông đẩy lên cao, tạo góc vai-hông-cổ chân khoảng 70°–120°. Hông hạ thấp hơn 120° là quá thấp.
// Gối gập quá 140° là lỗi nhẹ (cho phép gối cong). Ngưỡng chưa kiểm chứng bằng video thật.
export const DOWNWARD_DOG: ExerciseConfig = {
  id: "downward-dog",
  name: "Chó úp mặt",
  breathing: "Thở đều, hít vào giãn lưng, thở ra đẩy hông lên",
  avoidForInjuries: ["wrist", "shoulder"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "ankle"], agg: "mean" },
    knee: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 70,
    max: 120,
    hint: "Đẩy hông lên cao, tạo hình chữ V ngược, gót hướng xuống sàn.",
    tooHighCue: "Đẩy hông lên cao hơn",
    highlight: ["hip"],
  },
  faults: [
    { id: "kneeBend", label: "Gối gập quá nhiều", severity: "minor", metric: "knee", when: "below", threshold: 140, highlight: ["knee"], cue: "Duỗi gối nếu có thể" },
  ],
};

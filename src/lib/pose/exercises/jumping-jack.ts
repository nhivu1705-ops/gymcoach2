import type { ExerciseConfig } from "./types";

// Jumping jack, đếm theo tay: tay giơ cao qua đầu (góc tay so với thân ≥ 150°) là đủ.
// Lưu ý: chưa kiểm tra độ dang chân, chỉ đếm theo tay.
export const JUMPING_JACK: ExerciseConfig = {
  id: "jumping-jack",
  name: "Jumping jack",
  breathing: "Thở đều theo nhịp nhảy",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "wrist"],
  metrics: {
    // Đảo góc: tay thả xuống ~170, tay giơ cao ~10
    primary: { kind: "angle", joints: ["hip", "shoulder", "wrist"], agg: "mean", invert: true },
  },
  descendBelow: 60,
  ascendAbove: 110,
  goalAngle: 30,
  faults: [],
};

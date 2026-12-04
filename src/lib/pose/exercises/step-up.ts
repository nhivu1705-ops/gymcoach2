import type { ExerciseConfig } from "./types";

// Bước lên bục: đo như squat một chân. Bắt đầu rep khi gối gập dưới 150°, đứng hết khi trên 160°, đạt đủ ≤ 100°.
// Lỗi nặng: lưng đổ về trước quá 45°. CHƯA kiểm chứng bằng video: thời điểm đếm rep khi bước có thể khác với squat.
export const STEP_UP: ExerciseConfig = {
  id: "step-up",
  name: "Step-up",
  breathing: "Thở ra khi đứng lên trên bục · Hít vào khi bước xuống",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "mean" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [
    { id: "torso", label: "Lưng đổ về trước", severity: "major", metric: "torso", when: "above", threshold: 45, highlight: ["shoulder", "hip"], cue: "Giữ ngực mở, đứng thẳng lên bục" },
  ],
};

import type { ExerciseConfig } from "./types";

// Plank: đo số giây giữ thân thẳng (không đếm rep). Hông võng quá 15° là lỗi nặng, không tính giây.
export const PLANK: ExerciseConfig = {
  id: "plank",
  name: "Plank",
  breathing: "Thở đều, không nín thở",
  avoidForInjuries: ["wrist"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "ankle"],
  metrics: {
    primary: { kind: "line", joints: ["shoulder", "hip", "ankle"], agg: "max" },
  },
  // Không dùng cho chế độ hold, giữ 0 để kiểu dữ liệu đầy đủ
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  faults: [
    {
      id: "sag",
      label: "Hông võng",
      severity: "major",
      metric: "primary",
      when: "above",
      threshold: 15,
      highlight: ["hip"],
      cue: "Siết bụng và mông, giữ thân thẳng",
    },
  ],
};

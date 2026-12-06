import type { ExerciseConfig } from "./types";

// Push-up: góc khuỷu ~90° là chạm sâu. Hông võng hoặc chổng mông được đo bằng
// độ lệch khỏi đường thẳng vai-hông-cổ chân; lệch trên 20° là lỗi nặng.
export const PUSHUP: ExerciseConfig = {
  id: "pushup",
  name: "Push-up",
  breathing: "Hít vào khi hạ ngực · Thở ra khi đẩy lên",
  avoidForInjuries: ["wrist", "shoulder"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    // Âm: hông võng xuống. Dương: hông hếch lên (chổng mông).
    sag: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "min" },
    pike: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "max" },
  },
  descendBelow: 140,
  ascendAbove: 155,
  goalAngle: 95,
  faults: [
    {
      id: "sag",
      label: "Hông võng",
      severity: "major",
      metric: "sag",
      when: "below",
      threshold: -20,
      highlight: ["hip"],
      cue: "Giữ thân thẳng, siết bụng và mông",
    },
    {
      id: "pike",
      label: "Hông hếch lên",
      severity: "major",
      metric: "pike",
      when: "above",
      threshold: 20,
      highlight: ["hip"],
      cue: "Hạ hông xuống, giữ thân thẳng",
    },
  ],
};

import type { ExerciseConfig } from "./types";

// Chống đẩy tay đặt cao: cùng logic với push-up, chỉ khác độ cao tay. Ngưỡng khuỷu lấy theo push-up
// nhưng nới hơn một chút vì tay cao làm đường xuống ngắn hơn.
// Chưa kiểm chứng bằng video thật.
export const INCLINE_PUSH_UP: ExerciseConfig = {
  id: "incline-push-up",
  name: "Incline push-up",
  breathing: "Hít vào khi hạ ngực · Thở ra khi đẩy lên",
  avoidForInjuries: ["wrist", "shoulder"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    sag: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "min" },
    pike: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "max" },
  },
  descendBelow: 145,
  ascendAbove: 158,
  goalAngle: 100,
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

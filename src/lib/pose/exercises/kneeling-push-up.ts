import type { ExerciseConfig } from "./types";

// Chống đẩy quỳ gối: thân nằm trên đường gối (không dùng cổ chân). Đo võng/hếch bằng vai-hông-gối.
// Khuỷu ~95° là chạm sâu. Ngưỡng chưa kiểm chứng bằng video thật.
export const KNEELING_PUSH_UP: ExerciseConfig = {
  id: "kneeling-push-up",
  name: "Chống đẩy quỳ gối",
  breathing: "Hít vào khi hạ ngực · Thở ra khi đẩy lên",
  avoidForInjuries: ["wrist", "shoulder"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    sag: { kind: "bend", joints: ["shoulder", "hip", "knee"], agg: "min" },
    pike: { kind: "bend", joints: ["shoulder", "hip", "knee"], agg: "max" },
  },
  descendBelow: 140,
  ascendAbove: 155,
  goalAngle: 95,
  faults: [
    { id: "sag", label: "Hông võng", severity: "major", metric: "sag", when: "below", threshold: -20, highlight: ["hip"], cue: "Giữ thân thẳng, siết bụng" },
    { id: "pike", label: "Hông hếch lên", severity: "major", metric: "pike", when: "above", threshold: 20, highlight: ["hip"], cue: "Hạ hông xuống, giữ thân thẳng" },
  ],
};

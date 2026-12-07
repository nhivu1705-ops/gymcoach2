import type { ExerciseConfig } from "./types";

// Chống đẩy chân cao: cùng khuôn chống đẩy. Khuỷu ~95° là chạm sâu. Hông võng hoặc chổng mông lệch
// quá 20° là lỗi nặng. Ngưỡng chưa kiểm chứng bằng video thật.
export const DECLINE_PUSH_UP: ExerciseConfig = {
  id: "decline-push-up",
  name: "Chống đẩy chân cao",
  breathing: "Hít vào khi hạ ngực · Thở ra khi đẩy lên",
  avoidForInjuries: ["wrist", "shoulder"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    sag: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "min" },
    pike: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "max" },
  },
  descendBelow: 140,
  ascendAbove: 155,
  goalAngle: 95,
  faults: [
    { id: "sag", label: "Hông võng", severity: "major", metric: "sag", when: "below", threshold: -20, highlight: ["hip"], cue: "Giữ thân thẳng, siết bụng và mông" },
    { id: "pike", label: "Hông hếch lên", severity: "major", metric: "pike", when: "above", threshold: 20, highlight: ["hip"], cue: "Hạ hông xuống, giữ thân thẳng" },
  ],
};

import type { ExerciseConfig } from "./types";

// Kéo xô: ngồi máy, khuỷu duỗi ~165° khi thả và gập ~80° khi kéo xô về ngực. Đếm rep theo khuỷu.
// Thân ngả ra sau quá 25° là lỗi nhẹ (đà người). Ngưỡng chưa kiểm chứng bằng video thật.
export const LAT_PULLDOWN: ExerciseConfig = {
  id: "lat-pulldown",
  name: "Kéo xô",
  breathing: "Thở ra khi kéo xuống · Hít vào khi thả lên",
  avoidForInjuries: ["shoulder", "wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    lean: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 140,
  ascendAbove: 160,
  goalAngle: 80,
  faults: [
    { id: "lean", label: "Ngả người ra sau", severity: "minor", metric: "lean", when: "above", threshold: 25, highlight: ["shoulder", "hip"], cue: "Giữ thân thẳng, không ngả ra sau" },
  ],
};

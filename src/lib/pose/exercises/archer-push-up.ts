import type { ExerciseConfig } from "./types";

// Chống đẩy cung tên: đo tay đang gập sâu nhất (agg min). Chưa kiểm chứng bằng video thật.
export const ARCHER_PUSH_UP: ExerciseConfig = {
  id: "archer-push-up",
  name: "Archer push-up",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy hoặc kéo lên",
  requiredJoints: ["shoulder", "elbow", "wrist", "hip", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "min" },
    sag: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "min" },
  },
  descendBelow: 100,
  ascendAbove: 155,
  goalAngle: 80,
  faults: [
    { id: "sag", label: "Hông võng", severity: "major", metric: "sag", when: "below", threshold: -20, highlight: ["hip"], cue: "Giữ thân thẳng, siết bụng và mông" },
  ],
};

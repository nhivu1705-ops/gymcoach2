import type { ExerciseConfig } from "./types";

// Kéo xà ngang: nằm dưới xà, thân thẳng, kéo ngực lên xà. Khuỷu duỗi ~160° khi thả, gập ~80° khi kéo.
// Hông võng quá 20° là lỗi nặng. Ngưỡng chưa kiểm chứng bằng video thật.
export const INVERTED_ROW: ExerciseConfig = {
  id: "inverted-row",
  name: "Kéo xà ngang",
  breathing: "Thở ra khi kéo lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["shoulder", "wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    sag: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "min" },
  },
  descendBelow: 140,
  ascendAbove: 160,
  goalAngle: 80,
  faults: [
    { id: "sag", label: "Hông võng", severity: "major", metric: "sag", when: "below", threshold: -20, highlight: ["hip"], cue: "Siết bụng và mông, giữ thân thẳng" },
  ],
};

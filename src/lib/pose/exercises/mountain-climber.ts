import type { ExerciseConfig } from "./types";

// Leo núi: chống tay, đưa gối về phía ngực luân phiên. Góc hông bên gập nhất để đếm rep:
// gập dưới 110° là gối đã kéo về, duỗi trên 150° là hoàn tất một lần.
// Hông hếch lên hoặc võng xuống là lỗi nặng. Chưa kiểm chứng bằng video thật.
export const MOUNTAIN_CLIMBER: ExerciseConfig = {
  id: "mountain-climber",
  name: "Mountain climber",
  breathing: "Thở đều, đếm nhịp theo chân",
  avoidForInjuries: ["wrist"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "min" },
    pike: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "max" },
    sag: { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "min" },
  },
  descendBelow: 110,
  ascendAbove: 150,
  goalAngle: 100,
  faults: [
    {
      id: "pike",
      label: "Hông hếch lên",
      severity: "major",
      metric: "pike",
      when: "above",
      threshold: 25,
      highlight: ["hip"],
      cue: "Giữ hông ngang với vai và gót",
    },
    {
      id: "sag",
      label: "Hông võng",
      severity: "major",
      metric: "sag",
      when: "below",
      threshold: -20,
      highlight: ["hip"],
      cue: "Siết bụng, không để hông võng xuống",
    },
  ],
};

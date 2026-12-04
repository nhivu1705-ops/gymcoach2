import type { ExerciseConfig } from "./types";

// Squat ghế: ngồi xuống cho đến khi chạm ghế, nên sâu hơn squat thường (góc gối chạm ~90°).
// Ngưỡng xuống/lên giống squat. Lỗi nặng: lưng đổ về trước quá 50°; lỗi nhẹ: chụm gối khi đứng lên.
// CHƯA kiểm chứng bằng video thật; ngưỡng dựa trên hình học, cần thử thực tế trước khi tin.
export const CHAIR_SQUAT: ExerciseConfig = {
  id: "chair-squat",
  name: "Chair squat",
  breathing: "Hít vào khi xuống · Thở ra khi đứng lên",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "mean" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
    kneeGap: { kind: "ratio", num: "knee", den: "ankle", agg: "min" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 90,
  faults: [
    {
      id: "torso",
      label: "Lưng đổ về trước",
      severity: "major",
      metric: "torso",
      when: "above",
      threshold: 50,
      highlight: ["shoulder", "hip"],
      cue: "Giữ ngực mở, lưng thẳng khi ngồi xuống",
    },
    {
      id: "kneeCave",
      label: "Chụm gối",
      severity: "minor",
      metric: "kneeGap",
      when: "below",
      threshold: 0.75,
      highlight: ["knee"],
      cue: "Đẩy đầu gối ra theo hướng mũi chân",
    },
  ],
};

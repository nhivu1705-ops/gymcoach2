import type { ExerciseConfig } from "./types";

// Kéo giãn bắp chân vào tường: chân sau thẳng, gót chân sau phải giữ trên sàn.
// Lấy góc gối lớn nhất để chọn chân thẳng; giữ 150°–180° là đủ căng. Gót nhấc khỏi sàn là lỗi nặng.
// Chưa kiểm chứng bằng video thật.
export const CALF_STRETCH: ExerciseConfig = {
  id: "calf-stretch",
  name: "Calf stretch",
  mode: "hold",
  breathing: "Thở chậm, thả lỏng bắp chân",
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "max" },
    heel: { kind: "heelLift", agg: "max" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 150,
    max: 180,
    hint: "Chân sau thẳng, gót chạm sàn, hông đẩy về phía trước.",
    tooHighCue: "Duỗi thẳng chân sau",
    highlight: ["knee"],
  },
  faults: [
    { id: "heel", label: "Gót nhấc khỏi sàn", severity: "major", metric: "heel", when: "above", threshold: 0.05, highlight: ["ankle"], cue: "Ấn gót chân sau xuống sàn" },
  ],
};

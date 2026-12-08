import type { ExerciseConfig } from "./types";

// Đạp chân máy: gối gập ~90°–100° khi đủ sâu, duỗi gần thẳng khi đẩy lên. Đo gối trước bên nhỏ nhất.
// Gót chân nhấc khỏi bàn đạp là lỗi nhẹ. Ngưỡng chưa kiểm chứng bằng video thật; máy có thể che chân.
export const LEG_PRESS: ExerciseConfig = {
  id: "leg-press",
  name: "Đạp chân máy",
  breathing: "Hít vào khi hạ · Thở ra khi đẩy lên",
  avoidForInjuries: ["knee"],
  requiredJoints: ["hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "min" },
    heel: { kind: "heelLift", agg: "max" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [
    { id: "heel", label: "Gót chân nhấc lên", severity: "minor", metric: "heel", when: "above", threshold: 0.08, highlight: ["ankle"], cue: "Giữ gót chân ép chặt bàn đạp" },
  ],
};

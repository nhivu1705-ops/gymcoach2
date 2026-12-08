import type { ExerciseConfig } from "./types";

// Gối chạm ngực: nằm ngửa, kéo một gối sát ngực. Góc vai-hông-gối của chân gập khoảng 30°–80°.
// Ngưỡng chưa kiểm chứng bằng video thật; bài nằm nên camera cần thấy rõ vai, hông, gối.
export const KNEE_TO_CHEST: ExerciseConfig = {
  id: "knee-to-chest",
  name: "Gối chạm ngực",
  breathing: "Thở ra khi kéo gối, thở đều khi giữ",
  avoidForInjuries: ["lowerBack"],
  mode: "hold",
  requiredJoints: ["shoulder", "hip", "knee"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "hip", "knee"], agg: "min" },
  },
  descendBelow: 0,
  ascendAbove: 0,
  goalAngle: 0,
  holdCheck: {
    metric: "primary",
    min: 30,
    max: 80,
    hint: "Nằm ngửa, kéo một gối sát ngực, giữ lưng thấp trên sàn.",
    tooHighCue: "Kéo gối sát ngực hơn",
    highlight: ["knee"],
  },
  faults: [],
};

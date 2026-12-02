import type { ExerciseConfig } from "./types";

// Cuốn tay trước: góc khuỷu (vai-khuỷu-cổ tay) xuống > 150°, lên < 50°.
// Lỗi nặng: khuỷu vung ra trước quá 35°. Lỗi nhẹ: lưng ngả ra sau quá 12°.
export const BICEP_CURL: ExerciseConfig = {
  id: "bicep-curl",
  name: "Cuốn tay",
  breathing: "Thở ra khi cuốn lên · Hít vào khi hạ xuống",
  avoidForInjuries: ["wrist"],
  requiredJoints: ["shoulder", "elbow", "wrist", "hip"],
  metrics: {
    primary: { kind: "angle", joints: ["shoulder", "elbow", "wrist"], agg: "mean" },
    swing: { kind: "angle", joints: ["hip", "shoulder", "elbow"], agg: "max" },
    lean: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
  },
  descendBelow: 130,
  ascendAbove: 150,
  goalAngle: 50,
  faults: [
    { id: "swing", label: "Khuỷu vung ra trước", severity: "major", metric: "swing", when: "above", threshold: 35, highlight: ["elbow"], cue: "Giữ khuỷu sát thân, đừng vung tay" },
    { id: "lean", label: "Lưng ngả ra sau", severity: "minor", metric: "lean", when: "above", threshold: 12, highlight: ["shoulder", "hip"], cue: "Đứng thẳng, không ngả lưng" },
  ],
};

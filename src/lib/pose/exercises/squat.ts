import type { ExerciseConfig } from "./types";

// Squat: góc gối (hông–gối–cổ chân) từ 85° trở xuống mới tính là đủ sâu (trước là 100°).
// Trên dữ liệu EC3D, 100° bỏ sót hơn một nửa rep chưa đủ sâu; 85° không báo nhầm rep đúng nào
// (docs/form-eval-ec3d.md). Lỗi lưng nghiêng dùng ngưỡng 50° so với phương thẳng đứng;
// chụm gối khi tỉ lệ khoảng cách gối/cổ chân dưới 0.75.
export const SQUAT: ExerciseConfig = {
  id: "squat",
  name: "Squat",
  breathing: "Hít vào khi xuống · Thở ra khi đứng lên",
  avoidForInjuries: ["knee"],
  requiredJoints: ["shoulder", "hip", "knee", "ankle"],
  metrics: {
    primary: { kind: "angle", joints: ["hip", "knee", "ankle"], agg: "mean" },
    torso: { kind: "lean", top: "shoulder", bottom: "hip", agg: "max" },
    kneeGap: { kind: "ratio", num: "knee", den: "ankle", agg: "min" },
    heel: { kind: "heelLift", agg: "max" },
  },
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 85,
  faults: [
    {
      id: "torso",
      label: "Lưng cúi quá nhiều",
      // Lỗi nhẹ: vẫn nhắc, nhưng không làm mất rep chuẩn. Người dùng thấy rep khó đếm khi lỗi này là nặng.
      severity: "minor",
      metric: "torso",
      when: "above",
      threshold: 50,
      highlight: ["shoulder", "hip"],
      cue: "Giữ lưng thẳng, ngực mở",
    },
    {
      id: "kneeCave",
      label: "Chụm gối",
      severity: "minor",
      metric: "kneeGap",
      when: "below",
      threshold: 0.75,
      highlight: ["knee"],
      // Lời nhắc theo cách huấn luyện viên nói: nêu rõ việc cần làm và lý do an toàn cho khớp gối
      cue: "Giữ đầu gối thẳng hàng với mũi chân suốt động tác, để an toàn cho khớp gối",
    },
    {
      // Gót nhấc khỏi sàn: lỗi nhẹ, chỉ nhắc chứ không làm mất rep chuẩn.
      // Ngưỡng 0,15 chiều dài chân (trước là 0,08). Ở 0,08, sai số nhỏ của điểm gót và mũi chân
      // làm báo lỗi cổ chân liên tục khi người tập đứng chân phẳng. Vẫn chưa kiểm chứng bằng video thật.
      id: "heel",
      label: "Gót chân nhấc lên",
      severity: "minor",
      metric: "heel",
      when: "above",
      threshold: 0.15,
      highlight: ["ankle"],
      cue: "Gót chân giữ chặt sàn",
    },
  ],
};

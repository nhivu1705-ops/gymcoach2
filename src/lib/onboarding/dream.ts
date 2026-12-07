import type { Goal } from "@/lib/session/plan";

// Vóc dáng mơ ước: ba hình minh họa, mỗi hình ứng với một mục tiêu có sẵn. Chỉ là cách hỏi trực quan,
// không lưu thêm trường nào, vẫn ghi vào cùng khoá mục tiêu như trước.
export type Build = "lean" | "toned" | "strong";

export interface DreamOption {
  goal: Goal;
  build: Build;
  label: string;
  hint: string;
}

export const DREAM_OPTIONS: readonly DreamOption[] = [
  { goal: "fatloss", build: "lean", label: "Thon gọn, ít mỡ", hint: "Nhiều rep, nghỉ ngắn để giữ nhịp" },
  { goal: "base", build: "toned", label: "Săn chắc, cân đối", hint: "Làm quen kỹ thuật, nhịp vừa phải" },
  { goal: "muscle", build: "strong", label: "Vạm vỡ, nhiều cơ", hint: "Tập nặng hơn, nghỉ dài để hồi sức" },
];

/** Thông số hình vẽ theo đơn vị của viewBox 80×160: nửa bề rộng vai, eo, hông, bề rộng tay và chân. */
export const BUILD_SHAPE: Record<Build, { shoulder: number; waist: number; hip: number; arm: number; leg: number }> = {
  lean: { shoulder: 13, waist: 9, hip: 11, arm: 6, leg: 9 },
  toned: { shoulder: 17, waist: 11, hip: 13, arm: 8, leg: 11 },
  strong: { shoulder: 22, waist: 15, hip: 15, arm: 10, leg: 14 },
};

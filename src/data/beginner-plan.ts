// Lộ trình 2 tuần cho người mới: bài dễ trước, mỗi bài là id trong EXERCISES.
// Tuần 1 dùng biến thể dễ để học tư thế, tuần 2 mới chuyển sang bài gốc.
export interface PlanItem {
  exerciseId: string;
  // Bài thay thế dễ hơn khi chưa làm được bài chính. Không bắt buộc.
  easierId?: string;
}

export interface BeginnerWeek {
  n: number;
  items: readonly PlanItem[];
}

export const BEGINNER_PLAN: readonly BeginnerWeek[] = [
  {
    n: 1,
    items: [
      { exerciseId: "chair-squat" },
      { exerciseId: "incline-push-up" },
      { exerciseId: "glute-bridge" },
      { exerciseId: "plank" },
      { exerciseId: "brisk-walk" },
    ],
  },
  {
    n: 2,
    items: [
      { exerciseId: "squat", easierId: "chair-squat" },
      { exerciseId: "kneeling-push-up", easierId: "incline-push-up" },
      { exerciseId: "step-up" },
      { exerciseId: "dead-bug" },
      { exerciseId: "bird-dog" },
    ],
  },
];

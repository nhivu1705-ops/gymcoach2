export type MuscleGroup = "arms" | "hips" | "legs" | "chest_back" | "core" | "fullbody" | "yoga";
export type Difficulty = "basic" | "intermediate" | "advanced";

export interface Exercise {
  /** Trùng với mã bài trong lib/pose/exercises khi AI hỗ trợ (ví dụ "squat"). */
  id: string;
  nameVi: string;
  nameEn: string;
  group: MuscleGroup;
  primary: string[];
  secondary: string[];
  difficulty: Difficulty;
  /** Rỗng nghĩa là không cần dụng cụ. */
  equipment: string[];
  summary: string;
  steps: string[];
  mistakes: string[];
  /** true khi AI Coach có cấu hình đo và chấm form cho bài này. */
  aiSupported: boolean;
  /** Góc đặt camera gợi ý để AI bắt khớp chuẩn nhất (chỉ cần với bài AI). */
  cameraAngle?: "side" | "front";
  /** Câu hướng dẫn đặt camera hiển thị ở /coach. */
  cameraTip?: string;
}

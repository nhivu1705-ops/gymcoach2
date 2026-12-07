// Đổi bảng hỏi thành hồ sơ dinh dưỡng để trang Thực đơn khỏi phải hỏi lại. Hàm thuần.
import type { Profile, TrainingFrequency } from "../nutrition/tdee";
import { hasBodyInfo, type Onboarding } from "./onboarding";

// Khoá dùng chung với trang Thực đơn (đã lưu từ trước, không đổi để không mất dữ liệu cũ)
export const NUTRITION_PROFILE_KEY = "gymcoach.profile.v1";

/** Số buổi tập mỗi tuần (bảng hỏi tối thiểu 1) quy về nhóm tần suất của tính calo. */
function frequencyOf(days: number): TrainingFrequency {
  if (days <= 2) return "1-2";
  if (days <= 4) return "3-4";
  return "5+";
}

/** Trả về null nếu bảng hỏi chưa có giới tính, tuổi hoặc chiều cao (dữ liệu v2 cũ). */
export function nutritionProfileFromOnboarding(o: Onboarding): Profile | null {
  if (!hasBodyInfo(o)) return null;
  return {
    sex: o.sex,
    age: o.age,
    heightCm: o.heightCm,
    weightKg: o.weightKg,
    frequency: frequencyOf(o.daysPerWeek),
    // Mục tiêu "cải thiện vóc dáng" của bảng hỏi tương ứng với giữ cân trong tính calo
    goal: o.goal === "base" ? "maintain" : o.goal,
  };
}

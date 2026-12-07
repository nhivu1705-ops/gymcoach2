import { describe, expect, it } from "vitest";
import { nutritionProfileFromOnboarding, NUTRITION_PROFILE_KEY } from "@/lib/onboarding/nutrition-profile";
import { DEFAULT_ONBOARDING } from "@/lib/onboarding/onboarding";

const full = { ...DEFAULT_ONBOARDING, name: "Hanh", sex: "female" as const, age: 28, heightCm: 162, weightKg: 58, daysPerWeek: 4, goal: "fatloss" as const };

describe("hồ sơ dinh dưỡng từ bảng hỏi", () => {
  it("không tạo hồ sơ khi thiếu giới tính, tuổi hoặc chiều cao", () => {
    expect(nutritionProfileFromOnboarding(DEFAULT_ONBOARDING)).toBeNull();
    expect(nutritionProfileFromOnboarding({ ...full, age: undefined })).toBeNull();
  });
  it("chép đúng số liệu cơ thể", () => {
    expect(nutritionProfileFromOnboarding(full)).toEqual({ sex: "female", age: 28, heightCm: 162, weightKg: 58, frequency: "3-4", goal: "fatloss" });
  });
  it("đổi số buổi sang nhóm tần suất của tính calo", () => {
    expect(nutritionProfileFromOnboarding({ ...full, daysPerWeek: 1 })?.frequency).toBe("1-2");
    expect(nutritionProfileFromOnboarding({ ...full, daysPerWeek: 2 })?.frequency).toBe("1-2");
    expect(nutritionProfileFromOnboarding({ ...full, daysPerWeek: 5 })?.frequency).toBe("5+");
    expect(nutritionProfileFromOnboarding({ ...full, daysPerWeek: 7 })?.frequency).toBe("5+");
  });
  it("mục tiêu 'cải thiện vóc dáng' thành giữ cân, các mục tiêu khác giữ nguyên", () => {
    expect(nutritionProfileFromOnboarding({ ...full, goal: "base" })?.goal).toBe("maintain");
    expect(nutritionProfileFromOnboarding({ ...full, goal: "muscle" })?.goal).toBe("muscle");
  });
  it("khoá dùng chung với trang Thực đơn", () => {
    expect(NUTRITION_PROFILE_KEY).toBe("gymcoach.profile.v1");
  });
});

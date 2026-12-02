import { describe, expect, it } from "vitest";
import { DEFAULT_ONBOARDING, isOnboarding, loadOnboarding, saveOnboarding, ONBOARDING_KEY } from "@/lib/onboarding/onboarding";
import type { StorageLike } from "@/lib/storage";

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe("bảng hỏi ban đầu", () => {
  it("chấp nhận dữ liệu mặc định", () => {
    expect(isOnboarding(DEFAULT_ONBOARDING)).toBe(true);
  });
  it("từ chối số buổi ngoài 1–7 và trình độ lạ", () => {
    expect(isOnboarding({ ...DEFAULT_ONBOARDING, daysPerWeek: 0 })).toBe(false);
    expect(isOnboarding({ ...DEFAULT_ONBOARDING, daysPerWeek: 8 })).toBe(false);
    expect(isOnboarding({ ...DEFAULT_ONBOARDING, daysPerWeek: 2.5 })).toBe(false);
    expect(isOnboarding({ ...DEFAULT_ONBOARDING, level: "pro" })).toBe(false);
  });
  it("từ chối vùng đau không có trong danh sách", () => {
    expect(isOnboarding({ ...DEFAULT_ONBOARDING, injuries: ["ankle"] })).toBe(false);
  });
  it("lưu rồi đọc lại đúng dữ liệu", () => {
    const store = memory();
    const data = { ...DEFAULT_ONBOARDING, goal: "muscle" as const, daysPerWeek: 4, injuries: ["knee" as const], equipment: "gym" as const };
    expect(saveOnboarding(data, store)).toBe(true);
    expect(store.data.has(ONBOARDING_KEY)).toBe(true);
    expect(loadOnboarding(store)).toEqual(data);
  });
  it("dữ liệu hỏng trong bộ nhớ thì coi như chưa hỏi", () => {
    const store = memory();
    store.setItem(ONBOARDING_KEY, "{hỏng");
    expect(loadOnboarding(store)).toBeNull();
  });
});

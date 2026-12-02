import { describe, expect, it } from "vitest";
import { loadFeelings, saveFeeling, type StorageLike } from "@/lib/storage";

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const entry = { at: "2026-12-02T10:00:00.000Z", exercise: "squat" as const, setNumber: 1, feeling: "hard" as const, validReps: 8, totalAttempts: 9 };

describe("lưu cảm nhận", () => {
  it("lưu và đọc lại đúng", () => {
    const store = memory();
    expect(saveFeeling(entry, store)).toBe(true);
    expect(loadFeelings(store)).toEqual([entry]);
  });

  it("dữ liệu hỏng hoặc sai kiểu bị bỏ qua, không làm vỡ app", () => {
    const store = memory();
    store.setItem("gymcoach.feelings.v1", "{không phải json");
    expect(loadFeelings(store)).toEqual([]);
    store.setItem("gymcoach.feelings.v1", JSON.stringify([{ foo: 1 }]));
    expect(loadFeelings(store)).toEqual([]);
  });

  it("khi bộ nhớ bị chặn (setItem ném lỗi) thì trả về false, không ném ra ngoài", () => {
    const broken: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceeded");
      },
    };
    expect(saveFeeling(entry, broken)).toBe(false);
  });
});

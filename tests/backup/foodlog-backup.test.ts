import { describe, expect, it } from "vitest";
import { buildBackup, validateBackup } from "@/lib/backup/backup";
import { FOOD_LOG_KEY } from "@/lib/nutrition/food-log";
import type { StorageLike } from "@/lib/storage";

const entry = {
  id: "m1", at: "2026-12-02T12:00:00.000Z", date: "2026-12-02", dishName: "Cơm ức gà",
  thumb: "data:image/jpeg;base64,AA", items: [], total: { kcal: 420, protein: 40, carbs: 43, fat: 5 }, factor: 1,
};

describe("sao lưu nhật ký món ăn", () => {
  it("xuất và kiểm tra lại được nhật ký ảnh", () => {
    const store: StorageLike = {
      getItem: (k) => (k === FOOD_LOG_KEY ? JSON.stringify([entry]) : null),
      setItem: () => {},
    };
    const file = JSON.parse(JSON.stringify(buildBackup(store, new Date())));
    expect(file.data.foodLog).toHaveLength(1);
    const checked = validateBackup(file);
    expect(checked.ok).toBe(true);
  });
  it("từ chối nhật ký ảnh có dữ liệu sai", () => {
    const bad = { app: "gymcoach", version: 1, exportedAt: "x", data: { foodLog: [{ id: 1 }] } };
    expect(validateBackup(bad).ok).toBe(false);
  });
});

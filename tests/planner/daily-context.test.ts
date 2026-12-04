import { describe, expect, it } from "vitest";
import {
  DAILY_CONTEXT_KEY,
  defaultEquipmentFor,
  isDailyOverrides,
  loadDailyOverrides,
  resolveDailyContext,
  saveDailyOverrides,
} from "@/lib/planner/daily-context";
import { DAILY_VARIANT_KEY, isStoredVariant, variantFor, NO_VARIANT } from "@/lib/planner/today-plan";
import type { StorageLike } from "@/lib/storage";

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

describe("lựa chọn đã chỉnh trong ngày", () => {
  it("chỉ nhận các trường đã biết với giá trị cho phép", () => {
    expect(isDailyOverrides({})).toBe(true);
    expect(isDailyOverrides({ durationMinutes: 30, equipment: "none" })).toBe(true);
    expect(isDailyOverrides({ durationMinutes: 15 })).toBe(false);
    expect(isDailyOverrides({ energy: "strong" })).toBe(false);
    expect(isDailyOverrides({ equipment: "gym" })).toBe(false);
    expect(isDailyOverrides({ focusOverride: "legs" })).toBe(false);
    expect(isDailyOverrides({ unknownField: 1 })).toBe(false);
    expect(isDailyOverrides(null)).toBe(false);
  });

  it("lưu rồi đọc lại đúng, và trả về rỗng khi dữ liệu hỏng", () => {
    const store = memory();
    saveDailyOverrides({ durationMinutes: 30, energy: "high" }, store);
    expect(loadDailyOverrides(store)).toEqual({ durationMinutes: 30, energy: "high" });
    store.setItem(DAILY_CONTEXT_KEY, "{hỏng");
    expect(loadDailyOverrides(store)).toEqual({});
  });
});

describe("dụng cụ mặc định lấy từ bảng hỏi", () => {
  it("chỉ có thảm thì không dụng cụ; còn lại có tạ đơn; chưa có bảng hỏi thì giữ mặc định chung", () => {
    expect(defaultEquipmentFor("floor")).toBe("none");
    expect(defaultEquipmentFor("dumbbell")).toBe("dumbbell");
    expect(defaultEquipmentFor("gym")).toBe("dumbbell");
    expect(defaultEquipmentFor(null)).toBe("dumbbell");
    expect(defaultEquipmentFor(undefined)).toBe("dumbbell");
  });

  it("chưa tự chỉnh thì theo bảng hỏi; đã tự chỉnh thì giữ lựa chọn đó", () => {
    expect(resolveDailyContext({}, "floor").equipment).toBe("none");
    expect(resolveDailyContext({}, "gym").equipment).toBe("dumbbell");
    expect(resolveDailyContext({ equipment: "dumbbell" }, "floor").equipment).toBe("dumbbell");
  });

  it("chỉnh thời lượng không làm mất dụng cụ theo bảng hỏi", () => {
    const ctx = resolveDailyContext({ durationMinutes: 10 }, "floor");
    expect(ctx.durationMinutes).toBe(10);
    expect(ctx.equipment).toBe("none");
  });
});

describe("biến thể 'Đổi gợi ý' theo ngày", () => {
  it("nhận đúng dữ liệu và reset khi sang ngày khác", () => {
    expect(isStoredVariant({ date: "2026-12-04", n: 2 })).toBe(true);
    expect(isStoredVariant({ date: "2026-12-04", n: -1 })).toBe(false);
    expect(variantFor({ date: "2026-12-04", n: 2 }, "2026-12-04")).toBe(2);
    expect(variantFor({ date: "2026-12-04", n: 2 }, "2026-12-05")).toBe(0);
    expect(variantFor(NO_VARIANT, "2026-12-04")).toBe(0);
  });

  it("khoá lưu trữ đúng tên đã khai báo trong Backup", () => {
    expect(DAILY_VARIANT_KEY).toBe("gymcoach.dailyvariant.v1");
  });
});

describe("sao lưu lựa chọn trong ngày", () => {
  it("xuất và nhập lại đúng, và từ chối dữ liệu sai kiểu", async () => {
    const { buildBackup, validateBackup } = await import("@/lib/backup/backup");
    const store = memory();
    saveDailyOverrides({ durationMinutes: 10, energy: "low", focusOverride: "upper" }, store);
    store.setItem(DAILY_VARIANT_KEY, JSON.stringify({ date: "2026-12-04", n: 1 }));
    const file = buildBackup(store, new Date("2026-12-04T00:00:00Z"));
    expect(file.data.dailyContext).toEqual({ durationMinutes: 10, energy: "low", focusOverride: "upper" });
    expect(file.data.dailyVariant).toEqual({ date: "2026-12-04", n: 1 });

    expect(validateBackup(JSON.parse(JSON.stringify(file))).ok).toBe(true);
    expect(validateBackup({ ...file, data: { dailyContext: { durationMinutes: 99 } } }).ok).toBe(false);
    expect(validateBackup({ ...file, data: { dailyVariant: { date: 1, n: 1 } } }).ok).toBe(false);
  });
});

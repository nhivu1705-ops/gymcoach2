import { describe, expect, it } from "vitest";
import {
  DAILY_CONTEXT_KEY,
  DEFAULT_DAILY_CONTEXT,
  isDailyContext,
  loadDailyContext,
  saveDailyContext,
  withContext,
} from "@/lib/planner/daily-context";
import type { StorageLike } from "@/lib/storage";

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

describe("lựa chọn nhanh trong ngày", () => {
  it("nhận đúng các giá trị được phép và từ chối giá trị lạ", () => {
    expect(isDailyContext(DEFAULT_DAILY_CONTEXT)).toBe(true);
    expect(isDailyContext({ ...DEFAULT_DAILY_CONTEXT, durationMinutes: 15 })).toBe(false);
    expect(isDailyContext({ ...DEFAULT_DAILY_CONTEXT, energy: "strong" })).toBe(false);
    expect(isDailyContext({ ...DEFAULT_DAILY_CONTEXT, equipment: "gym" })).toBe(false);
    expect(isDailyContext({ ...DEFAULT_DAILY_CONTEXT, focusOverride: "legs" })).toBe(false);
    expect(isDailyContext(null)).toBe(false);
  });

  it("lưu rồi đọc lại đúng, và trả về mặc định khi dữ liệu hỏng", () => {
    const store = memory();
    const ctx = { durationMinutes: 30 as const, energy: "high" as const, equipment: "none" as const, focusOverride: "core" as const };
    expect(saveDailyContext(ctx, store)).toBe(true);
    expect(loadDailyContext(store)).toEqual(ctx);

    store.setItem(DAILY_CONTEXT_KEY, "{hỏng");
    expect(loadDailyContext(store)).toEqual(DEFAULT_DAILY_CONTEXT);
  });

  it("withContext trả về bản mới và không sửa đầu vào", () => {
    const next = withContext(DEFAULT_DAILY_CONTEXT, { energy: "low" });
    expect(next.energy).toBe("low");
    expect(DEFAULT_DAILY_CONTEXT.energy).toBe("normal");
  });
});

describe("sao lưu lựa chọn nhanh", () => {
  it("xuất và nhập lại đúng, và từ chối dữ liệu sai kiểu", async () => {
    const { buildBackup, validateBackup } = await import("@/lib/backup/backup");
    const store = memory();
    const ctx = { durationMinutes: 10 as const, energy: "low" as const, equipment: "none" as const, focusOverride: "upper" as const };
    saveDailyContext(ctx, store);
    const file = buildBackup(store, new Date("2026-12-04T00:00:00Z"));
    expect(file.data.dailyContext).toEqual(ctx);

    const ok = validateBackup(JSON.parse(JSON.stringify(file)));
    expect(ok.ok).toBe(true);

    const bad = validateBackup({ ...file, data: { dailyContext: { durationMinutes: 99 } } });
    expect(bad.ok).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { HEAVY_SETS, isSorenessEntry, recoveryAdvice, upsertSoreness, type SorenessEntry } from "@/lib/recovery/soreness";
import type { RegionStat } from "@/lib/progress/heatmap";

const stat = (id: RegionStat["id"], sets: number): RegionStat => ({ id, label: id, sets, days: sets > 0 ? 1 : 0, level: sets > 0 ? "low" : "untrained" });
const quiet = [stat("chest", 0), stat("legs", 0)];

describe("kiểm tra dữ liệu đau cơ", () => {
  it("nhận mục hợp lệ và từ chối mức đau hoặc vùng lạ", () => {
    expect(isSorenessEntry({ date: "2026-12-04", level: 2, regions: ["legs"] })).toBe(true);
    expect(isSorenessEntry({ date: "2026-12-04", level: 5, regions: [] })).toBe(false);
    expect(isSorenessEntry({ date: "2026-12-04", level: 1, regions: ["ankle"] })).toBe(false);
  });
  it("mỗi ngày chỉ giữ lần ghi mới nhất", () => {
    const first: SorenessEntry = { date: "2026-12-04", level: 1, regions: [] };
    const second: SorenessEntry = { date: "2026-12-04", level: 3, regions: ["legs"] };
    expect(upsertSoreness([first], second)).toEqual([second]);
  });
});

describe("gợi ý phục hồi", () => {
  it("đau rất nhiều thì nghỉ hẳn", () => {
    expect(recoveryAdvice({ date: "2026-12-04", level: 3, regions: ["legs"] }, quiet).mode).toBe("rest");
  });
  it("đau rõ thì tập nhẹ và tránh đúng vùng đau", () => {
    const r = recoveryAdvice({ date: "2026-12-04", level: 2, regions: ["back"] }, quiet);
    expect(r.mode).toBe("light");
    expect(r.avoid).toEqual(["back"]);
  });
  it("vùng tập nặng cả tuần thì ưu tiên vùng khác khi không đau", () => {
    const heat = [stat("legs", HEAVY_SETS), stat("arms", 2)];
    const r = recoveryAdvice(null, heat);
    expect(r.mode).toBe("normal");
    expect(r.avoid).toEqual(["legs"]);
  });
  it("không đau và không tập nặng thì tập theo lịch", () => {
    expect(recoveryAdvice(null, quiet)).toEqual({ mode: "normal", messageKey: expect.any(String), avoid: [] });
  });
});

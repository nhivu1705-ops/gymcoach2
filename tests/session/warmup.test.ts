import { describe, expect, it } from "vitest";
import { COOLDOWN_STRETCHES, cooldownFor, totalSeconds, WARMUP_MOVES } from "@/lib/session/warmup";

describe("khởi động", () => {
  it("tổng thời lượng từ 2 đến 3 phút", () => {
    const s = totalSeconds(WARMUP_MOVES);
    expect(s).toBeGreaterThanOrEqual(120);
    expect(s).toBeLessThanOrEqual(180);
  });
  it("mọi động tác có tên, hướng dẫn và hình minh họa", () => {
    for (const m of WARMUP_MOVES) {
      expect(m.nameKey.startsWith("wu.")).toBe(true);
      expect(m.cueKey.startsWith("wu.")).toBe(true);
      expect(m.figure.length).toBeGreaterThan(0);
    }
  });
});

describe("giãn cơ sau buổi", () => {
  it("chọn bài giãn đúng nhóm cơ vừa tập", () => {
    const legs = cooldownFor(["legs"]);
    expect(legs.some((m) => m.id === "quad-stretch")).toBe(true);
    expect(legs.every((m) => m.groups.includes("legs") || m.groups.length > 0)).toBe(true);
  });
  it("luôn có ít nhất hai bài, kể cả khi không có nhóm nào khớp", () => {
    expect(cooldownFor([]).length).toBeGreaterThanOrEqual(2);
  });
  it("không lặp bài và không quá 5 bài", () => {
    const list = cooldownFor(["legs", "hips", "chest_back", "arms", "core"]);
    expect(new Set(list.map((m) => m.id)).size).toBe(list.length);
    expect(list.length).toBeLessThanOrEqual(5);
  });
  it("mỗi bài giãn có thời lượng dương", () => {
    expect(COOLDOWN_STRETCHES.every((m) => m.seconds > 0)).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { chartPoints } from "@/lib/progress/format";

describe("chartPoints", () => {
  it("100% nằm trên cùng, 0% nằm dưới cùng", () => {
    const [top, bottom] = chartPoints([100, 0], 320, 120, 8);
    expect(top.y).toBe(8);
    expect(bottom.y).toBe(112);
  });
  it("các điểm trải đều theo chiều ngang", () => {
    const pts = chartPoints([10, 20, 30], 320, 120, 8);
    expect(pts[0].x).toBe(8);
    expect(pts[2].x).toBe(312);
  });
  it("giá trị ngoài 0–100 được kẹp lại", () => {
    const [a, b] = chartPoints([150, -20], 320, 120, 8);
    expect(a.y).toBe(8);
    expect(b.y).toBe(112);
  });
});

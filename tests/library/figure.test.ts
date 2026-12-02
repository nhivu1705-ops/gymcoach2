import { describe, expect, it } from "vitest";
import { buildFigure, CANVAS } from "@/lib/library/figure";
import { FIGURES } from "@/data/figures";
import { EXERCISES } from "@/data/exercises";

describe("khung xương minh họa", () => {
  it("mọi bài trong thư viện đều có minh họa hai pha", () => {
    for (const e of EXERCISES) expect(FIGURES[e.id], e.id).toBeDefined();
  });
  it("mọi điểm nằm trong khung hình, điểm thấp nhất chạm mặt đất", () => {
    for (const [id, phases] of Object.entries(FIGURES)) {
      for (const params of [phases.up, phases.down]) {
        const f = buildFigure(params);
        for (const p of Object.values(f)) {
          expect(p.x, id).toBeGreaterThanOrEqual(-1);
          expect(p.x, id).toBeLessThanOrEqual(CANVAS.width + 1);
          expect(p.y, id).toBeLessThanOrEqual(CANVAS.ground + 0.5);
        }
        const lowest = Math.max(...Object.values(f).map((p) => p.y));
        expect(Math.abs(lowest - CANVAS.ground), id).toBeLessThan(1);
      }
    }
  });
  it("squat: hai pha khác nhau, hông xuống thấp hơn khi gập", () => {
    const up = buildFigure(FIGURES.squat.up);
    const down = buildFigure(FIGURES.squat.down);
    expect(down.hip.y).toBeGreaterThan(up.hip.y);
  });
  it("độ dài đoạn xương giữ nguyên giữa các pha", () => {
    const a = buildFigure(FIGURES.pushup.up);
    const b = buildFigure(FIGURES.pushup.down);
    const len = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);
    expect(len(a.hip, a.knee)).toBeCloseTo(len(b.hip, b.knee), 0);
  });
});

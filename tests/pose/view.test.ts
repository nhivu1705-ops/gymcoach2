import { describe, expect, it } from "vitest";
import { bodyViewOf } from "@/lib/pose/view";
import { LANDMARK_INDEX, type Joint, type Side } from "@/lib/pose/landmarks";
import { pt } from "./fixtures";
import type { Point } from "@/lib/pose/math";

// Khung 33 điểm, mặc định đều thấy. Đặt từng khớp theo toạ độ để kiểm tra tỉ lệ vai/thân.
function frame(shoulderGap: number, opts: { hidden?: Partial<Record<string, true>> } = {}): Point[] {
  const lm: Point[] = Array.from({ length: 33 }, () => pt(0.5, 0.5));
  const put = (joint: Joint, side: Side, x: number, y: number) => {
    const hidden = opts.hidden?.[`${joint}-${side}`];
    lm[LANDMARK_INDEX[joint][side]] = pt(x, y, hidden ? 0.1 : 1);
  };
  // Thân dài 0.4 (vai y=0.3, hông y=0.7), vai cách nhau shoulderGap quanh x=0.5
  put("shoulder", "left", 0.5 - shoulderGap / 2, 0.3);
  put("shoulder", "right", 0.5 + shoulderGap / 2, 0.3);
  put("hip", "left", 0.5 - shoulderGap / 2, 0.7);
  put("hip", "right", 0.5 + shoulderGap / 2, 0.7);
  return lm;
}

describe("bodyViewOf: chính diện, nghiêng, quay ngang", () => {
  it("hai vai tách xa (tỉ lệ > 0,45) là chính diện", () => {
    // vai cách 0.25, thân 0.4 → tỉ lệ 0.625
    expect(bodyViewOf(frame(0.25))).toBe("front");
  });

  it("hai vai gần chồng nhau (tỉ lệ < 0,28) là quay ngang", () => {
    // vai cách 0.05, thân 0.4 → tỉ lệ 0.125
    expect(bodyViewOf(frame(0.05))).toBe("side");
  });

  it("tỉ lệ ở giữa là nghiêng", () => {
    // vai cách 0.14, thân 0.4 → tỉ lệ 0.35
    expect(bodyViewOf(frame(0.14))).toBe("slant");
  });

  it("thiếu một vai hoặc một hông thì không xác định", () => {
    expect(bodyViewOf(frame(0.25, { hidden: { "shoulder-left": true } }))).toBeNull();
    expect(bodyViewOf(frame(0.25, { hidden: { "hip-right": true } }))).toBeNull();
  });

  it("thân có độ dài 0 thì không xác định, không chia cho 0", () => {
    const lm = frame(0.25);
    lm[LANDMARK_INDEX.hip.left] = pt(0.5, 0.3);
    lm[LANDMARK_INDEX.hip.right] = pt(0.5, 0.3);
    lm[LANDMARK_INDEX.shoulder.left] = pt(0.5, 0.3);
    lm[LANDMARK_INDEX.shoulder.right] = pt(0.5, 0.3);
    expect(bodyViewOf(lm)).toBeNull();
  });

  it("kết quả không đổi khi lật người theo chiều ngang", () => {
    const lm = frame(0.05);
    const flipped = lm.map((p) => ({ ...p, x: 1 - p.x }));
    expect(bodyViewOf(flipped)).toBe(bodyViewOf(lm));
  });
});

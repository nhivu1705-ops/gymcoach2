import { describe, expect, it } from "vitest";
import { createGestureDetector, handPose, type Pt } from "@/lib/pose/gesture";

// Tư thế đứng thẳng: mũi ở y=0.2, vai ở y=0.4, cổ tay hạ ở y=0.6
const pose = (lw: number, rw: number): Pt[] => {
  const lm: Pt[] = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 1 }));
  lm[0] = { x: 0.5, y: 0.2, visibility: 1 };
  lm[11] = { x: 0.4, y: 0.4, visibility: 1 };
  lm[12] = { x: 0.6, y: 0.4, visibility: 1 };
  lm[15] = { x: 0.35, y: lw, visibility: 1 };
  lm[16] = { x: 0.65, y: rw, visibility: 1 };
  return lm;
};
const HANDS_DOWN = pose(0.6, 0.6);
const BOTH_UP = pose(0.1, 0.1);
const ONE_AT_SHOULDER = pose(0.6, 0.41);

describe("nhận diện tay", () => {
  it("hai tay trên đầu", () => {
    expect(handPose(BOTH_UP).bothUp).toBe(true);
    expect(handPose(HANDS_DOWN).bothUp).toBe(false);
  });
  it("một tay ngang vai", () => {
    expect(handPose(ONE_AT_SHOULDER).oneAtShoulder).toBe(true);
    expect(handPose(HANDS_DOWN).oneAtShoulder).toBe(false);
  });
  it("khớp không thấy rõ thì không nhận diện", () => {
    const lm = pose(0.1, 0.1);
    lm[15] = { ...lm[15], visibility: 0.1 };
    expect(handPose(lm).bothUp).toBe(false);
  });
});

describe("giữ tay đủ lâu mới phát lệnh", () => {
  it("giữ hai tay trên đầu 2 giây thì bỏ qua nghỉ, chỉ phát một lần", () => {
    const d = createGestureDetector(2000);
    expect(d.update(BOTH_UP, 0)).toBeNull();
    expect(d.update(BOTH_UP, 1500)).toBeNull();
    expect(d.update(BOTH_UP, 2000)).toBe("skip");
    expect(d.update(BOTH_UP, 3000)).toBeNull();
  });
  it("hạ tay giữa chừng thì phải giữ lại từ đầu", () => {
    const d = createGestureDetector(2000);
    d.update(BOTH_UP, 0);
    d.update(HANDS_DOWN, 1000);
    expect(d.update(BOTH_UP, 1500)).toBeNull();
    expect(d.update(BOTH_UP, 3400)).toBeNull();
    expect(d.update(BOTH_UP, 3500)).toBe("skip");
  });
  it("một tay ngang vai giữ đủ thì tạm dừng", () => {
    const d = createGestureDetector(2000);
    d.update(ONE_AT_SHOULDER, 0);
    expect(d.update(ONE_AT_SHOULDER, 2100)).toBe("pause");
  });
});

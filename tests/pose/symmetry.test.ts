import { describe, expect, it } from "vitest";
import { symmetryCue, symmetryGap, SYMMETRY_THRESHOLD_DEG } from "@/lib/pose/symmetry";

describe("so sánh hai bên", () => {
  it("chênh lệch là trị tuyệt đối", () => {
    expect(symmetryGap(100, 88)).toBe(12);
    expect(symmetryGap(88, 100)).toBe(12);
  });
  it("chênh ít hơn ngưỡng thì không nhắc", () => {
    expect(symmetryCue(90, 90 + SYMMETRY_THRESHOLD_DEG - 1)).toBeNull();
  });
  it("bên có góc lớn hơn là bên chưa xuống sâu", () => {
    expect(symmetryCue(110, 85)).toBe("Bên trái chưa xuống sâu bằng bên phải, thử đều hai bên.");
    expect(symmetryCue(85, 110)).toBe("Bên phải chưa xuống sâu bằng bên trái, thử đều hai bên.");
  });
});

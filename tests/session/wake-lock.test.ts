import { describe, expect, it } from "vitest";
import { shouldRequestWakeLock } from "@/lib/session/wake-lock";

describe("quy tắc giữ sáng màn hình", () => {
  it("xin khóa khi tab hiện và chưa có khóa", () => {
    expect(shouldRequestWakeLock("visible", false)).toBe(true);
  });
  it("không xin thêm khi đã có khóa đang hoạt động", () => {
    expect(shouldRequestWakeLock("visible", true)).toBe(false);
  });
  it("không xin khi tab bị ẩn (người dùng đã chuyển tab)", () => {
    expect(shouldRequestWakeLock("hidden", false)).toBe(false);
  });
});

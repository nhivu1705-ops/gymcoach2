import { describe, expect, it } from "vitest";
import { formatDayLabel } from "@/lib/home/week-strip";

describe("formatDayLabel", () => {
  it("giữ tiếng Việt mặc định", () => {
    expect(formatDayLabel("2026-12-07")).toBe("Thứ Hai 7/12");
  });

  it("đổi sang tiếng Anh khi được yêu cầu", () => {
    expect(formatDayLabel("2026-12-07", "en")).toBe("Monday 7/12");
  });
});

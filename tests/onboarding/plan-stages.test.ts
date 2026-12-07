import { describe, expect, it } from "vitest";
import { planStages } from "@/lib/onboarding/plan-stages";

const base = { goal: "muscle" as const, daysPerWeek: 4, equipment: "dumbbell" as const, injuries: [] as const };

describe("các dòng màn chờ tạo kế hoạch", () => {
  it("nhắc đúng câu trả lời của người dùng", () => {
    const lines = planStages({ ...base, injuries: [...base.injuries] });
    expect(lines[0]).toContain("Tăng cân và tăng cơ");
    expect(lines[1]).toBe("Lịch: 4 buổi mỗi tuần");
    expect(lines[2]).toContain("Có tạ đơn hoặc ghế");
  });

  it("có vùng đau thì ghi rõ vùng cần tránh, không có thì ghi là không có", () => {
    expect(planStages({ ...base, injuries: ["knee", "wrist"] }).join("\n")).toContain("Tránh bài tải vùng");
    expect(planStages({ ...base, injuries: [] }).join("\n")).toContain("Không có vùng cần tránh");
  });

  it("không chứa số liệu hay lời hứa kết quả", () => {
    const text = planStages({ ...base, injuries: [] }).join(" ");
    expect(text).not.toMatch(/kg|%|giảm|đảm bảo/i);
  });
});

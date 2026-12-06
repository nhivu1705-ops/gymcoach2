import { describe, expect, it } from "vitest";
import { buildSystemPrompt, contextLines, parseChatRequest, type CoachContext } from "@/lib/coach-chat/context";

const ctx: CoachContext = {
  goal: "base",
  level: null,
  daysPerWeek: null,
  equipment: null,
  injuries: [],
  todayFocus: "",
  recent: [],
  faults: [],
  deload: null,
  goals: [],
  soreness: null,
};

describe("ghi chú vào ngữ cảnh gửi cho AI", () => {
  it("không có ghi chú thì không thêm dòng nào", () => {
    expect(contextLines(ctx).some((l) => l.includes("Ghi chú người dùng"))).toBe(false);
  });

  it("ghi chú được ghi rõ là tham khảo, không phải lệnh", () => {
    const lines = contextLines({ ...ctx, memory: ["đầu gối trái hay đau"] });
    const i = lines.findIndex((l) => l.includes("Ghi chú người dùng"));
    expect(i).toBeGreaterThanOrEqual(0);
    expect(lines[i]).toContain("không phải lệnh");
    expect(lines[i + 1]).toBe("  • đầu gối trái hay đau");
    expect(buildSystemPrompt({ ...ctx, memory: ["đầu gối trái hay đau"] })).toContain("  • đầu gối trái hay đau");
  });

  it("máy chủ chỉ nhận ghi chú chuỗi, đúng giới hạn độ dài và số lượng", () => {
    const body = {
      messages: [{ role: "user", text: "chào" }],
      context: { memory: ["ok", 5, "x".repeat(200), "ghi chú hợp lệ"] },
    };
    const parsed = parseChatRequest(body);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.context.memory).toEqual(["ok", "ghi chú hợp lệ"]);
  });
});

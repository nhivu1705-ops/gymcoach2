import { describe, expect, it } from "vitest";
import { buildSystemPrompt, parseChatRequest } from "@/lib/coach-chat/context";

function ctxOf() {
  const r = parseChatRequest({ messages: [{ role: "user", text: "Hôm nay tập gì?" }], context: { goal: "base" } });
  if (!r.ok) throw new Error("expected ok");
  return r.context;
}

describe("ngôn ngữ của lời nhắc hệ thống", () => {
  it("mặc định trả lời tiếng Việt, như trước", () => {
    expect(buildSystemPrompt(ctxOf())).toContain("trả lời bằng tiếng Việt");
  });

  it("khi chọn tiếng Anh thì yêu cầu trả lời bằng tiếng Anh", () => {
    const prompt = buildSystemPrompt(ctxOf(), "en");
    expect(prompt).toContain("Reply in English");
    expect(prompt).not.toContain("trả lời bằng tiếng Việt");
  });
});

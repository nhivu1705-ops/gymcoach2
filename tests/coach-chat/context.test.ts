import { describe, expect, it } from "vitest";
import { buildSystemPrompt, MAX_MESSAGES, MAX_TEXT, parseChatRequest, summarizeRecent } from "@/lib/coach-chat/context";
import type { SessionRecord } from "@/lib/progress/history";

const ok = { messages: [{ role: "user", text: "Hôm nay mệt, tập gì?" }], context: { goal: "fatloss", injuries: ["knee"], todayFocus: "Core" } };

describe("kiểm tra yêu cầu chat", () => {
  it("nhận yêu cầu hợp lệ và giữ ngữ cảnh đã làm sạch", () => {
    const r = parseChatRequest(ok);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.context.goal).toBe("fatloss");
      expect(r.context.injuries).toEqual(["knee"]);
    }
  });
  it("từ chối khi không có tin nhắn hoặc quá nhiều", () => {
    expect(parseChatRequest({ messages: [] }).ok).toBe(false);
    const many = Array.from({ length: MAX_MESSAGES + 1 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: "x" }));
    expect(parseChatRequest({ messages: many }).ok).toBe(false);
  });
  it("từ chối tin nhắn quá dài hoặc để trống", () => {
    expect(parseChatRequest({ messages: [{ role: "user", text: "x".repeat(MAX_TEXT + 1) }] }).ok).toBe(false);
    expect(parseChatRequest({ messages: [{ role: "user", text: "   " }] }).ok).toBe(false);
  });
  it("tin nhắn cuối phải là của người dùng", () => {
    expect(parseChatRequest({ messages: [{ role: "assistant", text: "Chào" }] }).ok).toBe(false);
  });
  it("bỏ các giá trị ngữ cảnh lạ thay vì tin vào chúng", () => {
    const r = parseChatRequest({ messages: ok.messages, context: { goal: "hack", injuries: ["ankle", "knee"], daysPerWeek: 99 } });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.context.goal).toBe("base");
      expect(r.context.injuries).toEqual(["knee"]);
      expect(r.context.daysPerWeek).toBeNull();
    }
  });
});

describe("lời nhắc hệ thống", () => {
  it("ghi mục tiêu, vùng đau và cảnh báo an toàn", () => {
    const parsed = parseChatRequest(ok);
    if (!parsed.ok) throw new Error("expected ok");
    const prompt = buildSystemPrompt(parsed.context);
    expect(prompt).toContain("Giảm cân");
    expect(prompt).toContain("đầu gối");
    expect(prompt).toContain("dừng tập");
  });
});

describe("tóm tắt buổi gần đây", () => {
  it("lấy tối đa ba buổi mới nhất và tên bài", () => {
    const mk = (id: string, day: number): SessionRecord => ({
      id,
      startedAt: new Date(2026, 11, day, 9).toISOString(),
      endedAt: new Date(2026, 11, day, 9, 20).toISOString(),
      goal: "base",
      sets: [{ exercise: "squat", setNumber: 1, targetReps: 8, validReps: 7, totalAttempts: 8, feeling: null, faultCounts: {} }],
    });
    const out = summarizeRecent([mk("a", 1), mk("b", 3), mk("c", 2), mk("d", 4)]);
    expect(out).toHaveLength(3);
    expect(out[0].date).toBe("2026-12-04");
    expect(out[0].exercises).toEqual(["Squat"]);
  });
});

describe("ngữ cảnh lỗi form, mục tiêu và tình trạng cơ", () => {
  it("nhận lỗi, mục tiêu và tình trạng cơ, và đưa vào lời nhắc", () => {
    const r = parseChatRequest({
      messages: [{ role: "user", text: "Hôm nay tập gì?" }],
      context: { goal: "base", faults: ["Squat: Chụm gối"], deload: null, goals: [{ exercise: "squat", target: 100, done: 40 }], soreness: "Đau rõ: Chân" },
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.context.faults).toEqual(["Squat: Chụm gối"]);
    expect(r.context.goals[0].done).toBe(40);
    const prompt = buildSystemPrompt(r.context);
    expect(prompt).toContain("Chụm gối");
    expect(prompt).toContain("squat: 40/100");
    expect(prompt).toContain("Đau rõ: Chân");
  });
  it("lỗi form và mục tiêu sai kiểu thì bỏ qua", () => {
    const r = parseChatRequest({ messages: [{ role: "user", text: "x" }], context: { faults: [1, "ok"], goals: [{ exercise: 5 }] } });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.context.faults).toEqual(["ok"]);
      expect(r.context.goals).toEqual([]);
    }
  });
});

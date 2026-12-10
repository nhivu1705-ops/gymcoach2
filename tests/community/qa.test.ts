import { describe, expect, it } from "vitest";
import {
  AUTO_HIDE_REPORTS,
  MAX_ANSWERS,
  addAnswer,
  canPost,
  checkAnswerInput,
  checkQuestionInput,
  containsPersonalInfo,
  isVisible,
  markHelpful,
  newQuestion,
  reportQuestion,
  type Answer,
} from "@/lib/community/qa";

const base = { title: "Squat đau gối thì sao?", body: "Mình tập 2 tuần rồi", tag: "Squat" };
const ans = (id: string): Answer => ({ id, authorName: "An", body: "Thử giảm độ sâu", createdAt: "2026-12-04T00:00:00Z", helpful: 0 });

describe("checkQuestionInput", () => {
  it("trả khoá dịch cho lỗi tiêu đề ngắn", () => {
    const r = checkQuestionInput({ title: "abc", body: "ok", tag: "" });
    if (!r.ok) expect(r.key).toBe("cm.v.titleMin");
    if (!r.ok) expect(r.vars).toEqual({ min: 5 });
  });
  it("accepts a valid question and trims it", () => {
    const r = checkQuestionInput({ title: "  Squat đau gối thì sao?  ", body: " ok ", tag: "" });
    expect(r).toEqual({ ok: true, value: { title: "Squat đau gối thì sao?", body: "ok", tag: null } });
  });

  it("rejects a short title and a long title", () => {
    expect(checkQuestionInput({ title: "abc", body: "", tag: "" }).ok).toBe(false);
    expect(checkQuestionInput({ title: "x".repeat(121), body: "", tag: "" }).ok).toBe(false);
  });

  it("rejects non-object input", () => {
    expect(checkQuestionInput(null).ok).toBe(false);
    expect(checkQuestionInput("text").ok).toBe(false);
  });

  it("rejects phone numbers and emails", () => {
    expect(checkQuestionInput({ title: "Liên hệ 0912 345 678 nhé", body: "", tag: "" }).ok).toBe(false);
    expect(checkQuestionInput({ title: "Hỏi thêm", body: "mail: a@b.com", tag: "" }).ok).toBe(false);
  });
});

describe("containsPersonalInfo", () => {
  it("detects a Vietnamese mobile number and an email", () => {
    expect(containsPersonalInfo("gọi +84 912 345 678")).toBe(true);
    expect(containsPersonalInfo("nhắn user.name@gmail.com")).toBe(true);
  });

  it("does not flag ordinary workout numbers", () => {
    expect(containsPersonalInfo("3 hiệp 12 rep, nghỉ 60 giây")).toBe(false);
  });
});

describe("checkAnswerInput", () => {
  it("requires a non-empty body", () => {
    expect(checkAnswerInput({ body: "   " }).ok).toBe(false);
  });

  it("rejects answers over the limit and with personal info", () => {
    expect(checkAnswerInput({ body: "x".repeat(1001) }).ok).toBe(false);
    expect(checkAnswerInput({ body: "zalo 0901234567" }).ok).toBe(false);
  });
});

describe("canPost", () => {
  it("allows the first post and posts after the cooldown", () => {
    expect(canPost(null, 1000, 60_000)).toBe(true);
    expect(canPost(0, 60_000, 60_000)).toBe(true);
  });

  it("blocks posts within the cooldown", () => {
    expect(canPost(0, 59_999, 60_000)).toBe(false);
  });
});

describe("question lifecycle", () => {
  it("creates a question with no answers and visible", () => {
    const q = newQuestion("q1", "An", base, "2026-12-04T00:00:00Z");
    expect(q.answers).toEqual([]);
    expect(q.reports).toBe(0);
    expect(isVisible(q)).toBe(true);
  });

  it("appends answers without mutating the original", () => {
    const q = newQuestion("q1", "An", base, "t");
    const q2 = addAnswer(q, ans("a1"));
    expect(q.answers).toHaveLength(0);
    expect(q2.answers).toHaveLength(1);
  });

  it("stops adding answers at the cap", () => {
    let q = newQuestion("q1", "An", base, "t");
    for (let i = 0; i < MAX_ANSWERS + 5; i++) q = addAnswer(q, ans(`a${i}`));
    expect(q.answers).toHaveLength(MAX_ANSWERS);
  });

  it("counts helpful votes on one answer only", () => {
    let q = newQuestion("q1", "An", base, "t");
    q = addAnswer(q, ans("a1"));
    q = addAnswer(q, ans("a2"));
    q = markHelpful(q, "a2");
    expect(q.answers.map((a) => a.helpful)).toEqual([0, 1]);
  });

  it("counts a reporter once", () => {
    let q = newQuestion("q1", "An", base, "t");
    q = reportQuestion(q, "h1");
    q = reportQuestion(q, "h1");
    expect(q.reports).toBe(1);
  });

  it("hides a question after enough distinct reports", () => {
    let q = newQuestion("q1", "An", base, "t");
    for (let i = 0; i < AUTO_HIDE_REPORTS; i++) q = reportQuestion(q, `h${i}`);
    expect(q.hidden).toBe(true);
    expect(isVisible(q)).toBe(false);
  });
});

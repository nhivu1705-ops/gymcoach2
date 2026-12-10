import { describe, expect, it } from "vitest";
import { validateRules, MAX_KEYWORDS } from "@/lib/admin/rules";
import { lastDays, topQuestions } from "@/lib/admin/stats";

const rule = { id: "water", keywords: ["nuoc"], answer: "Uống 35 ml mỗi kg." };

describe("kiểm tra quy tắc admin", () => {
  it("trả khoá dịch và biến cho từng lỗi", () => {
    const bad = validateRules([{ ...rule, id: "Bad Id" }]);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.key).toBe("adm.v.ruleId");
    const dup = validateRules([rule, rule]);
    if (!dup.ok) expect(dup.vars).toEqual({ id: "water" });
  });
  it("nhận quy tắc hợp lệ và giữ cờ an toàn", () => {
    const r = validateRules([{ ...rule, safety: true }]);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.rules[0].safety).toBe(true);
  });
  it("từ chối mã trùng, mã sai định dạng, từ khoá rỗng hoặc quá nhiều", () => {
    expect(validateRules([rule, rule]).ok).toBe(false);
    expect(validateRules([{ ...rule, id: "Bad Id" }]).ok).toBe(false);
    expect(validateRules([{ ...rule, keywords: [] }]).ok).toBe(false);
    expect(validateRules([{ ...rule, keywords: Array.from({ length: MAX_KEYWORDS + 1 }, () => "x") }]).ok).toBe(false);
    expect(validateRules([{ ...rule, keywords: ["  "] }]).ok).toBe(false);
  });
  it("từ chối câu trả lời trống và không phải danh sách", () => {
    expect(validateRules([{ ...rule, answer: "   " }]).ok).toBe(false);
    expect(validateRules({ id: "x" }).ok).toBe(false);
  });
});

describe("thống kê", () => {
  it("xếp câu hỏi theo số lần, bỏ mục bằng 0", () => {
    const top = topQuestions({ "nuoc": 5, "dau gau": 9, "bo": 0 });
    expect(top).toEqual([{ text: "dau gau", count: 9 }, { text: "nuoc", count: 5 }]);
  });
  it("chuỗi ngày đủ độ dài, ngày thiếu số liệu bằng 0", () => {
    const days = lastDays({ "2026-12-04": { chats: 3, errors: 1 } }, "2026-12-04", 3);
    expect(days.map((d) => d.date)).toEqual(["2026-12-02", "2026-12-03", "2026-12-04"]);
    expect(days[2]).toEqual({ date: "2026-12-04", chats: 3, errors: 1, photos: 0, photoErrors: 0, photoMs: 0 });
    expect(days[0].chats).toBe(0);
  });
});

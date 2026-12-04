import { describe, expect, it } from "vitest";
import { hashVerifyToken, isExpired, newVerifyToken, tokenMatches, verifyExpiresAt, verifyMail } from "@/lib/auth/verify";

describe("mã xác nhận email", () => {
  it("mã ngẫu nhiên, băm khớp đúng và sai thì không khớp", () => {
    const t = newVerifyToken();
    expect(t.length).toBeGreaterThan(30);
    expect(newVerifyToken()).not.toBe(t);
    const h = hashVerifyToken(t);
    expect(h).not.toContain(t);
    expect(tokenMatches(t, h)).toBe(true);
    expect(tokenMatches("khac", h)).toBe(false);
  });
  it("hết hạn sau 24 giờ, thiếu hạn thì coi là hết hạn", () => {
    const now = 1_700_000_000_000;
    const exp = verifyExpiresAt(now);
    expect(isExpired(exp, now + 1000)).toBe(false);
    expect(isExpired(exp, now + 25 * 3600000)).toBe(true);
    expect(isExpired(undefined, now)).toBe(true);
  });
  it("thư có link và tên, tiêu đề tiếng Việt", () => {
    const m = verifyMail("https://x.test/api/auth/verify?token=abc", "Hanh");
    expect(m.subject).toContain("Xác nhận");
    expect(m.text).toContain("https://x.test/api/auth/verify?token=abc");
    expect(m.html).toContain("Hanh");
  });
});

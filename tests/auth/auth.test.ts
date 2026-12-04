import { describe, expect, it } from "vitest";
import { createSessionToken, normalizeEmail, readSessionToken, validEmail, validPassword } from "@/lib/auth/auth";

const SECRET = "a-long-test-secret-value";
const NOW = 1_700_000_000_000;

describe("email và mật khẩu", () => {
  it("chuẩn hoá email về chữ thường, bỏ khoảng trắng", () => {
    expect(normalizeEmail("  Hanh@Gmail.COM ")).toBe("hanh@gmail.com");
  });
  it("nhận email đúng định dạng, từ chối email thiếu @ hoặc thiếu đuôi", () => {
    expect(validEmail("hanh@gmail.com")).toBe(true);
    expect(validEmail("hanh.gmail.com")).toBe(false);
    expect(validEmail("hanh@gmail")).toBe(false);
  });
  it("mật khẩu tối thiểu 8 ký tự", () => {
    expect(validPassword("1234567")).not.toBeNull();
    expect(validPassword("12345678")).toBeNull();
  });
});

describe("token phiên", () => {
  it("đọc lại đúng người dùng khi chưa hết hạn", () => {
    const t = createSessionToken("hanh@gmail.com", NOW, SECRET);
    expect(readSessionToken(t, NOW + 1000, SECRET)?.sub).toBe("hanh@gmail.com");
  });
  it("sai khoá bí mật hoặc bị sửa nội dung thì không hợp lệ", () => {
    const t = createSessionToken("hanh@gmail.com", NOW, SECRET);
    expect(readSessionToken(t, NOW, "another-secret-value-here")).toBeNull();
    const [body, sig] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "admin@x.com", exp: NOW + 999999 })).toString("base64url");
    expect(readSessionToken(`${forged}.${sig}`, NOW, SECRET)).toBeNull();
    expect(body).toBeTruthy();
  });
  it("hết hạn thì không hợp lệ, không có khoá thì không hợp lệ", () => {
    const t = createSessionToken("hanh@gmail.com", NOW, SECRET);
    expect(readSessionToken(t, NOW + 31 * 86400000, SECRET)).toBeNull();
    expect(readSessionToken(t, NOW, "")).toBeNull();
    expect(readSessionToken(undefined, NOW, SECRET)).toBeNull();
  });
});

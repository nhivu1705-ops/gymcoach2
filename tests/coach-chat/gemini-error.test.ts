import { describe, expect, it } from "vitest";
import { geminiErrorMessage } from "@/lib/coach-chat/gemini-text";

describe("lỗi Gemini", () => {
  it("phân biệt sai khoá, hết lượt, lỗi máy chủ và lỗi mạng", () => {
    expect(geminiErrorMessage({ status: 400, message: "API key not valid" }).message).toContain("không hợp lệ");
    expect(geminiErrorMessage({ status: 403, message: "denied" }).message).toContain("từ chối khoá");
    expect(geminiErrorMessage({ status: 429, message: "quota" }).message).toContain("hết lượt");
    expect(geminiErrorMessage({ status: 503, message: "busy" }).message).toContain("tạm thời");
    expect(geminiErrorMessage(new TypeError("fetch failed")).message).toContain("không gọi được");
  });
  it("không bao giờ chứa khoá API trong thông báo", () => {
    expect(geminiErrorMessage({ status: 400, message: "API key AIzaSecret123 not valid" }).message).not.toContain("AIza");
  });
});

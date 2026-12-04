import { describe, expect, it } from "vitest";
import { FALLBACK_MODELS, modelCandidates, shouldTryNextModel } from "@/lib/coach-chat/gemini-text";

describe("modelCandidates", () => {
  it("model chính đứng đầu, không trùng với dự phòng", () => {
    expect(modelCandidates("gemini-flash-lite-latest")).toEqual(["gemini-flash-lite-latest", FALLBACK_MODELS[0]]);
    expect(modelCandidates(FALLBACK_MODELS[0])).toEqual([FALLBACK_MODELS[0]]);
  });
});

describe("shouldTryNextModel", () => {
  it("thử model khác khi lỗi model, quota, máy chủ hoặc quá giờ", () => {
    expect(shouldTryNextModel({ status: 503, message: "overloaded" })).toBe(true);
    expect(shouldTryNextModel({ status: 404 })).toBe(true);
    expect(shouldTryNextModel({ status: 429 })).toBe(true);
    expect(shouldTryNextModel(new Error("request timeout"))).toBe(true);
  });
  it("không thử lại khi lỗi key hoặc quyền", () => {
    expect(shouldTryNextModel({ status: 400, message: "API key not valid" })).toBe(false);
    expect(shouldTryNextModel({ status: 403 })).toBe(false);
  });
});

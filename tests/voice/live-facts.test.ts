import { describe, expect, it } from "vitest";
import { parseLiveFacts } from "@/lib/voice/live-facts";

const ok = {
  exercise: "Squat",
  fault: "Đầu gối vào trong",
  cue: "Đẩy gối ra ngoài",
  joints: ["đầu gối"],
  measured: null,
  repNumber: 2,
};

describe("parseLiveFacts", () => {
  it("nhận payload đúng và mặc định recent rỗng", () => {
    expect(parseLiveFacts(ok)).toEqual({ ...ok, recent: [] });
  });
  it("nhận recent tối đa 6 câu", () => {
    const f = parseLiveFacts({ ...ok, recent: ["a", "b", "c", "d", "e", "f"] });
    expect(f?.recent).toHaveLength(6);
  });
  it("từ chối recent quá 6 câu hoặc có phần tử không phải chuỗi", () => {
    expect(parseLiveFacts({ ...ok, recent: ["a", "b", "c", "d", "e", "f", "g"] })).toBeNull();
    expect(parseLiveFacts({ ...ok, recent: ["a", 3] })).toBeNull();
    expect(parseLiveFacts({ ...ok, recent: "a" })).toBeNull();
  });
  it("từ chối câu trong recent quá dài", () => {
    expect(parseLiveFacts({ ...ok, recent: ["x".repeat(161)] })).toBeNull();
  });
  it("từ chối số đo sai kiểu", () => {
    expect(parseLiveFacts({ ...ok, measured: { value: "62", limit: 50, when: "above", unit: "°" } })).toBeNull();
    expect(parseLiveFacts({ ...ok, measured: { value: 62, limit: 50, when: "left", unit: "°" } })).toBeNull();
  });
  it("từ chối khi thiếu trường bắt buộc", () => {
    expect(parseLiveFacts({ ...ok, fault: "" })).toBeNull();
    expect(parseLiveFacts(null)).toBeNull();
  });
});

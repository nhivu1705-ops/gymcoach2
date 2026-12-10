import { describe, expect, it } from "vitest";
import { createLineMemory, LINE_MEMORY_SIZE } from "@/lib/voice/line-memory";

describe("line memory", () => {
  it("giữ đúng thứ tự cũ trước mới", () => {
    const m = createLineMemory();
    m.push("một");
    m.push("hai");
    expect(m.recent()).toEqual(["một", "hai"]);
  });

  it("chỉ giữ vài câu gần nhất", () => {
    const m = createLineMemory();
    for (let i = 0; i < LINE_MEMORY_SIZE + 3; i++) m.push(`c${i}`);
    const r = m.recent();
    expect(r).toHaveLength(LINE_MEMORY_SIZE);
    expect(r[0]).toBe("c3");
    expect(r[r.length - 1]).toBe(`c${LINE_MEMORY_SIZE + 2}`);
  });

  it("bỏ qua câu rỗng và cắt khoảng trắng", () => {
    const m = createLineMemory();
    m.push("   ");
    m.push("  đầu gối  ");
    expect(m.recent()).toEqual(["đầu gối"]);
  });

  it("recent trả bản sao, sửa không ảnh hưởng bộ nhớ", () => {
    const m = createLineMemory();
    m.push("a");
    m.recent().push("b");
    expect(m.recent()).toEqual(["a"]);
  });
});

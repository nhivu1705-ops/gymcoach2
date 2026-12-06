import { describe, expect, it } from "vitest";
import { addMemoryNote, isMemoryList, MAX_MEMORY_LEN, MAX_MEMORY_NOTES, removeMemoryNote, type MemoryNote } from "@/lib/coach-chat/memory";

const at = "2026-12-06T10:00:00.000Z";
const note = (id: string, text = "ghi chú"): MemoryNote => ({ id, text, createdAt: at });

describe("ghi chú để AI nhớ", () => {
  it("thêm ghi chú sạch, bỏ khoảng trắng hai đầu, không sửa mảng cũ", () => {
    const base = [note("a")];
    const next = addMemoryNote(base, "  đầu gối trái đau  ", "b", at);
    expect(next.map((n) => n.text)).toEqual(["ghi chú", "đầu gối trái đau"]);
    expect(base.length).toBe(1);
  });

  it("bỏ qua ghi chú rỗng hoặc quá dài", () => {
    expect(addMemoryNote([], "   ", "x", at)).toEqual([]);
    expect(addMemoryNote([], "a".repeat(MAX_MEMORY_LEN + 1), "x", at)).toEqual([]);
  });

  it("giữ tối đa số lượng quy định, bỏ ghi chú cũ nhất", () => {
    let list: MemoryNote[] = [];
    for (let i = 0; i < MAX_MEMORY_NOTES + 3; i++) list = addMemoryNote(list, `ghi ${i}`, `id${i}`, at);
    expect(list.length).toBe(MAX_MEMORY_NOTES);
    expect(list[0].id).toBe("id3");
  });

  it("xoá đúng ghi chú theo id", () => {
    expect(removeMemoryNote([note("a"), note("b")], "a").map((n) => n.id)).toEqual(["b"]);
  });

  it("kiểm tra dữ liệu lưu trữ: từ chối ghi chú rỗng, quá dài hoặc ngày sai", () => {
    expect(isMemoryList([note("a")])).toBe(true);
    expect(isMemoryList([{ id: "a", text: "  ", createdAt: at }])).toBe(false);
    expect(isMemoryList([{ id: "a", text: "x", createdAt: "không phải ngày" }])).toBe(false);
    expect(isMemoryList("chuỗi")).toBe(false);
  });
});

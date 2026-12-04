import { describe, expect, it } from "vitest";
import { addMistake, isMistake, MAX_MISTAKES, newestFirst, removeMistake, setNote, type MistakeRecord } from "@/lib/mistakes/mistakes";
import { createSnapshotPolicy } from "@/lib/pose/snapshot-policy";

const rec = (id: string, at: string, note = ""): MistakeRecord => ({ id, at, exercise: "squat", setNumber: 1, cue: "Gối chụm vào trong", note });

describe("bản ghi lỗi", () => {
  it("nhận bản ghi hợp lệ, từ chối bài lạ và ghi chú quá dài", () => {
    expect(isMistake(rec("a", "2026-12-04T09:00:00.000Z"))).toBe(true);
    expect(isMistake({ ...rec("a", "2026-12-04T09:00:00.000Z"), exercise: "ankle" })).toBe(false);
    expect(isMistake({ ...rec("a", "2026-12-04T09:00:00.000Z"), note: "x".repeat(301) })).toBe(false);
  });
  it("thêm, sửa ghi chú, xoá và giữ tối đa số bản ghi", () => {
    let list: MistakeRecord[] = [];
    list = addMistake(list, rec("a", "2026-12-04T09:00:00.000Z"));
    list = setNote(list, "a", "hay bị chụm gối");
    expect(list[0].note).toBe("hay bị chụm gối");
    expect(removeMistake(list, "a")).toEqual([]);
    for (let i = 0; i < MAX_MISTAKES + 5; i++) list = addMistake(list, rec(`r${i}`, "2026-12-04T09:00:00.000Z"));
    expect(list).toHaveLength(MAX_MISTAKES);
    expect(list[list.length - 1].id).toBe(`r${MAX_MISTAKES + 4}`);
  });
  it("xếp mới nhất lên đầu", () => {
    const sorted = newestFirst([rec("old", "2026-12-01T09:00:00.000Z"), rec("new", "2026-12-04T09:00:00.000Z")]);
    expect(sorted[0].id).toBe("new");
  });
});

describe("quyết định chụp ảnh", () => {
  it("chụp lần đầu, không chụp lại trong thời gian chờ", () => {
    const p = createSnapshotPolicy({ cooldownMs: 8000, maxPerSet: 3 });
    expect(p.shouldCapture(0)).toBe(true);
    expect(p.shouldCapture(3000)).toBe(false);
    expect(p.shouldCapture(8000)).toBe(true);
  });
  it("tối đa số ảnh mỗi hiệp, sang hiệp mới thì reset", () => {
    const p = createSnapshotPolicy({ cooldownMs: 1000, maxPerSet: 2 });
    expect(p.shouldCapture(0)).toBe(true);
    expect(p.shouldCapture(2000)).toBe(true);
    expect(p.shouldCapture(4000)).toBe(false);
    p.resetSet();
    expect(p.shouldCapture(4100)).toBe(true);
  });
});

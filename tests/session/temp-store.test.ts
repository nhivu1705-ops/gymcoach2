import { describe, expect, it } from "vitest";
import {
  addTempChange,
  isTempChange,
  isTempChangeList,
  MAX_TEMP_CHANGES,
  removeTempChange,
  TEMP_CHANGES_KEY,
  tempNoticeKey,
  trainingLoadOn,
  upcomingOrActive,
  type TempChange,
} from "@/lib/session/temporary";
import { buildBackup, BACKUP_KEYS, restoreBackup, validateBackup } from "@/lib/backup/backup";

const illness: TempChange = { kind: "illness", start: "2026-12-10", end: "2026-12-12" };
const travel: TempChange = { kind: "travel", start: "2026-12-20", end: "2026-12-22" };

describe("kiểu dữ liệu thay đổi tạm thời", () => {
  it("nhận đúng thay đổi hợp lệ và từ chối dữ liệu hỏng", () => {
    expect(isTempChange(illness)).toBe(true);
    expect(isTempChange({ kind: "party", start: "2026-12-10", end: "2026-12-12" })).toBe(false);
    expect(isTempChange({ kind: "travel", start: "2026-12-12", end: "2026-12-10" })).toBe(false);
    expect(isTempChange({ kind: "travel", start: "10/12/2026", end: "12/12/2026" })).toBe(false);
    expect(isTempChange(null)).toBe(false);
    expect(isTempChangeList([illness, travel])).toBe(true);
    expect(isTempChangeList([illness, { kind: "travel" }])).toBe(false);
  });
});

describe("thêm và xoá", () => {
  it("thêm xong danh sách được sắp xếp theo ngày bắt đầu, không sửa mảng cũ", () => {
    const base = [travel];
    const next = addTempChange(base, illness);
    expect(next.map((c) => c.kind)).toEqual(["illness", "travel"]);
    expect(base).toEqual([travel]);
  });

  it("thay đổi không hợp lệ không được thêm vào", () => {
    const bad = { kind: "travel", start: "2026-12-12", end: "2026-12-10" } as TempChange;
    expect(addTempChange([illness], bad)).toEqual([illness]);
  });

  it("giữ tối đa số lượng quy định, bỏ các thay đổi cũ nhất", () => {
    let list: TempChange[] = [];
    for (let i = 0; i < MAX_TEMP_CHANGES + 5; i++) {
      const day = String((i % 28) + 1).padStart(2, "0");
      list = addTempChange(list, { kind: "deload", start: `2026-01-${day}`, end: `2026-01-${day}` });
    }
    expect(list.length).toBe(MAX_TEMP_CHANGES);
  });

  it("xoá đúng vị trí, chỉ số sai thì giữ nguyên", () => {
    expect(removeTempChange([illness, travel], 0)).toEqual([travel]);
    expect(removeTempChange([illness, travel], 9)).toEqual([illness, travel]);
  });
});

describe("hiển thị và tải tập", () => {
  it("ẩn thay đổi đã hết hạn lâu, giữ thay đổi sắp tới và vừa kết thúc", () => {
    const old: TempChange = { kind: "travel", start: "2026-11-01", end: "2026-11-03" };
    const shown = upcomingOrActive("2026-12-06", [old, illness, travel]);
    expect(shown).toEqual([illness, travel]);
  });

  it("ốm đang diễn ra thì tải bằng 0 và nhãn là ốm", () => {
    expect(trainingLoadOn("2026-12-11", [illness])).toEqual({ load: 0, kind: "illness" });
  });
});

describe("sao lưu", () => {
  function memory(init: Record<string, string> = {}) {
    const m = new Map(Object.entries(init));
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
      raw: m,
    };
  }

  it("xuất và khôi phục đủ thay đổi tạm thời", () => {
    expect(BACKUP_KEYS.tempChanges).toBe(TEMP_CHANGES_KEY);
    const source = memory({ [TEMP_CHANGES_KEY]: JSON.stringify([illness, travel]) });
    const file = buildBackup(source, new Date("2026-12-06T10:00:00Z"));
    const checked = validateBackup(JSON.parse(JSON.stringify(file)));
    expect(checked.ok).toBe(true);
    const target = memory();
    if (checked.ok) restoreBackup(checked.data, target);
    expect(JSON.parse(target.raw.get(TEMP_CHANGES_KEY)!)).toEqual([illness, travel]);
  });
});

describe("thông báo hôm nay", () => {
  it("ốm đang diễn ra báo nghỉ, vừa hết ốm báo tăng dần, không có gì thì null", () => {
    expect(tempNoticeKey("2026-12-11", [illness])).toBe("dash.temp.illness");
    expect(tempNoticeKey("2026-12-13", [illness])).toBe("dash.temp.recovery");
    expect(tempNoticeKey("2026-12-30", [illness])).toBeNull();
  });

  it("đi công tác đang diễn ra vẫn được báo dù không đổi tải", () => {
    expect(tempNoticeKey("2026-12-21", [travel])).toBe("dash.temp.travel");
    expect(tempNoticeKey("2026-12-23", [travel])).toBeNull();
  });

  it("tuần giảm tải báo giảm tải", () => {
    const deload: TempChange = { kind: "deload", start: "2026-12-07", end: "2026-12-09" };
    expect(tempNoticeKey("2026-12-08", [deload])).toBe("dash.temp.deload");
  });
});

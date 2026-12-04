import { describe, expect, it } from "vitest";
import { csvCell, sessionsToCsv } from "@/lib/progress/csv";
import { hapticPattern } from "@/lib/audio/haptics";
import type { SessionRecord } from "@/lib/progress/history";

describe("csvCell", () => {
  it("bọc ô có dấu phẩy và nhân đôi ngoặc kép", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('nói "ok"')).toBe('"nói ""ok"""');
    expect(csvCell(12)).toBe("12");
  });
});

describe("sessionsToCsv", () => {
  it("một hiệp một dòng, có BOM và tên bài tiếng Việt", () => {
    const s = {
      id: "1",
      startedAt: new Date(2026, 11, 7, 18, 5).toISOString(),
      sets: [{ exercise: "squat", setNumber: 1, validReps: 8, totalAttempts: 10, targetReps: 10, feeling: "hard" }],
    } as unknown as SessionRecord;
    const csv = sessionsToCsv([s]);
    expect(csv.startsWith("﻿")).toBe(true);
    const lines = csv.replace("﻿", "").trim().split("\r\n");
    expect(lines[0]).toBe("ngay,gio,bai,hiep,rep_chuan,tong_lan,cam_nhan");
    expect(lines[1]).toBe("2026-12-07,18:05,Squat,1,8,10,Nặng");
  });
  it("không có buổi nào thì chỉ có dòng tiêu đề", () => {
    expect(sessionsToCsv([]).replace("﻿", "").trim()).toBe("ngay,gio,bai,hiep,rep_chuan,tong_lan,cam_nhan");
  });
});

describe("hapticPattern", () => {
  it("rep chuẩn ngắn, cảnh báo form dài hơn", () => {
    expect(hapticPattern("repSuccess")).toEqual([40]);
    expect(hapticPattern("formWarning").length).toBeGreaterThan(1);
  });
});

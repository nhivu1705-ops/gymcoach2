import { describe, expect, it } from "vitest";
import { addDays, buildProgramIcs, escapeText, foldLine, sessionDates, weekdayOf } from "@/lib/program/calendar";
import { buildProgram, type ProgramInput } from "@/lib/program/program";

const INPUT: ProgramInput = {
  goal: "base",
  level: "beginner",
  daysPerWeek: 3,
  minutesPerSession: 15,
  equipment: "floor",
  injuries: [],
  focus: [],
};
const program = (over: Partial<ProgramInput> = {}) => buildProgram({ ...INPUT, ...over }, "p1", "2026-12-05");
const STAMP = "20261205T120000Z";

describe("lịch theo ngày", () => {
  it("cộng ngày qua tháng và năm đúng", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-02-27", 2)).toBe("2026-03-01");
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
  });

  it("tìm thứ trong tuần đúng", () => {
    expect(weekdayOf("2026-12-05")).toBe(6); // Thứ Bảy
    expect(weekdayOf("2026-12-07")).toBe(1); // Thứ Hai
  });

  it("buổi tập rơi vào các thứ đã định và tăng dần theo tuần", () => {
    const p = program({ daysPerWeek: 3 });
    const dates = sessionDates(p, "2026-12-07"); // Thứ Hai
    expect(dates).toHaveLength(12);
    expect(dates.slice(0, 3).map((d) => weekdayOf(d.date))).toEqual([1, 3, 5]);
    expect(dates[0].date).toBe("2026-12-07");
    expect(dates[3].date > dates[2].date).toBe(true);
    const sorted = [...dates].map((d) => d.date).sort();
    expect(sorted).toEqual(dates.map((d) => d.date));
  });
});

describe("buildProgramIcs", () => {
  const ics = buildProgramIcs(program({ daysPerWeek: 4 }), { startDate: "2026-12-07", hour: 18, minute: 30, stamp: STAMP });
  const events = ics.split("BEGIN:VEVENT").length - 1;

  it("có một sự kiện cho mỗi buổi trong 4 tuần", () => {
    expect(events).toBe(16);
  });

  it("có khối VCALENDAR bao quanh và dùng CRLF", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
    expect(ics.includes("\r\n")).toBe(true);
  });

  it("giờ bắt đầu là giờ người dùng chọn, không đổi sang UTC", () => {
    expect(ics).toContain("DTSTART:20261207T183000");
    expect(ics).toContain("DTEND:");
    expect(ics).not.toMatch(/DTSTART:\d{8}T\d{6}Z/);
  });

  it("mỗi sự kiện có nhắc trước đúng số phút", () => {
    expect(ics.match(/TRIGGER:-PT10M/g)?.length).toBe(16);
    expect(ics.match(/BEGIN:VALARM/g)?.length).toBe(16);
  });

  it("UID ổn định và duy nhất", () => {
    const uids = ics.match(/UID:[^\r\n]+/g) ?? [];
    expect(new Set(uids).size).toBe(16);
    expect(uids[0]).toBe("UID:p1-1-1@gymcoach");
  });

  it("nội dung có bài tập và được escape đúng", () => {
    expect(ics).toContain("Squat: 2 hiệp × 8 rep");
    expect(ics).toContain("\\n");
    expect(ics).not.toMatch(/SUMMARY:[^\r\n]*[^\\],/);
  });

  it("giờ kết thúc vượt nửa đêm vẫn hợp lệ", () => {
    const late = buildProgramIcs(program(), { startDate: "2026-12-07", hour: 23, minute: 50, stamp: STAMP });
    expect(late).toMatch(/DTEND:2026120[78]T\d{6}/);
  });
});

describe("escape và gấp dòng", () => {
  it("escape dấu phẩy, chấm phẩy, gạch chéo và xuống dòng", () => {
    expect(escapeText("a,b;c\\d\ne")).toBe("a\\,b\;c\\\\d\\ne");
  });

  it("gấp dòng dài và giữ nguyên dòng ngắn", () => {
    const long = "x".repeat(200);
    const folded = foldLine(long);
    for (const part of folded.split("\r\n")) expect(part.length).toBeLessThanOrEqual(75);
    expect(foldLine("ngắn")).toBe("ngắn");
  });

  it("không cắt giữa ký tự tiếng Việt có dấu", () => {
    const folded = foldLine("ệ".repeat(100));
    const back = folded.split("\r\n").map((p, i) => (i === 0 ? p : p.slice(1))).join("");
    expect(back).toBe("ệ".repeat(100));
  });
});

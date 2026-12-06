import { describe, expect, it } from "vitest";
import { memoryStore } from "../helpers";
import { buildProgram, type ProgramItem } from "@/lib/program/program";
import {
  DAILY_KEY,
  entryFor,
  isDailyEntry,
  loadDailyEntries,
  manualTrainedDates,
  patchEntry,
  saveDailyEntries,
  suggestsShortVersion,
  type DailyEntry,
} from "@/lib/daily/entries";
import { freeDates, isMoves, moveSession, scheduledSessions, sessionId } from "@/lib/daily/schedule";
import { SHORT_MINUTES, shortVersion } from "@/lib/daily/short";
import { dayStatus, formatDayHeader, rangeLabel, weekDates } from "@/lib/home/week-strip";

const PROGRAM = buildProgram(
  { goal: "base", level: "beginner", daysPerWeek: 3, minutesPerSession: 15, equipment: "floor", injuries: [], focus: [] },
  "p1",
  "2026-12-07", // Thứ Hai
);

describe("ghi nhanh theo ngày", () => {
  it("gộp thay đổi vào đúng ngày và giữ các ngày khác", () => {
    let list: DailyEntry[] = [];
    list = patchEntry(list, "2026-12-06", { energy: "ok" });
    list = patchEntry(list, "2026-12-06", { durationMin: 25 });
    list = patchEntry(list, "2026-12-05", { restDay: true });
    expect(list).toHaveLength(2);
    expect(entryFor(list, "2026-12-06")).toEqual({ date: "2026-12-06", energy: "ok", restDay: false, durationMin: 25 });
    expect(list.map((e) => e.date)).toEqual(["2026-12-05", "2026-12-06"]);
  });

  it("không đổi danh sách đầu vào", () => {
    const before: DailyEntry[] = [];
    patchEntry(before, "2026-12-06", { energy: "low" });
    expect(before).toHaveLength(0);
  });

  it("kiểm tra kiểu từ localStorage: thời lượng ngoài khoảng bị loại", () => {
    expect(isDailyEntry({ date: "2026-12-06", energy: null, restDay: false, durationMin: 0 })).toBe(false);
    expect(isDailyEntry({ date: "2026-12-06", energy: "bad", restDay: false, durationMin: null })).toBe(false);
    expect(isDailyEntry({ date: "06/12/2026", energy: null, restDay: false, durationMin: null })).toBe(false);
    expect(isDailyEntry({ date: "2026-12-06", energy: "ok", restDay: false, durationMin: 30 })).toBe(true);
  });

  it("lưu và đọc lại qua localStorage, dữ liệu hỏng trả về rỗng", () => {
    const store = memoryStore();
    saveDailyEntries([{ date: "2026-12-06", energy: "high", restDay: false, durationMin: 40 }], store);
    expect(store.data.has(DAILY_KEY)).toBe(true);
    expect(loadDailyEntries(store)).toEqual([{ date: "2026-12-06", energy: "high", restDay: false, durationMin: 40 }]);
    store.setItem(DAILY_KEY, "{hỏng");
    expect(loadDailyEntries(store)).toEqual([]);
  });

  it("chỉ ngày có thời lượng tự ghi mới tính là đã tập", () => {
    const list: DailyEntry[] = [
      { date: "2026-12-05", energy: "ok", restDay: false, durationMin: null },
      { date: "2026-12-06", energy: null, restDay: false, durationMin: 20 },
    ];
    expect([...manualTrainedDates(list)]).toEqual(["2026-12-06"]);
  });

  it("'Vừa sức' gợi ý phiên bản ngắn, các mức khác thì không", () => {
    expect(suggestsShortVersion("ok")).toBe(true);
    expect(suggestsShortVersion("low")).toBe(false);
    expect(suggestsShortVersion("high")).toBe(false);
    expect(suggestsShortVersion(null)).toBe(false);
  });
});

describe("lịch và dời buổi", () => {
  it("mỗi buổi theo lịch có mã ổn định và ngày theo lộ trình", () => {
    const s = scheduledSessions(PROGRAM, {});
    expect(s).toHaveLength(12);
    expect(s[0]).toMatchObject({ id: sessionId(0, 0), date: "2026-12-07", originalDate: "2026-12-07" });
  });

  it("dời buổi thì ngày hiển thị đổi, ngày gốc giữ nguyên", () => {
    const moves = moveSession({}, "w0d0", "2026-12-09", "2026-12-07");
    const s = scheduledSessions(PROGRAM, moves).find((x) => x.id === "w0d0");
    expect(s).toMatchObject({ date: "2026-12-09", originalDate: "2026-12-07" });
  });

  it("dời về ngày gốc thì xoá lần dời", () => {
    const moved = moveSession({}, "w0d0", "2026-12-09", "2026-12-07");
    expect(moveSession(moved, "w0d0", "2026-12-07", "2026-12-07")).toEqual({});
  });

  it("không có lộ trình thì không có buổi nào", () => {
    expect(scheduledSessions(null, {})).toEqual([]);
  });

  it("gợi ý ngày trống không có buổi theo lịch", () => {
    const s = scheduledSessions(PROGRAM, {});
    const free = freeDates(s, ["2026-12-07", "2026-12-08", "2026-12-09"]);
    expect(free).toEqual(["2026-12-08"]);
  });

  it("kiểm tra kiểu của bản ghi dời buổi", () => {
    expect(isMoves({ w0d0: "2026-12-09" })).toBe(true);
    expect(isMoves({ x: "2026-12-09" })).toBe(false);
    expect(isMoves({ w0d0: 5 })).toBe(false);
  });
});

describe("phiên bản 10 phút", () => {
  const items: ProgramItem[] = [
    { exercise: "squat", sets: 3, target: 10, restSec: 45 },
    { exercise: "pushup", sets: 3, target: 10, restSec: 45 },
    { exercise: "plank", sets: 3, target: 20, restSec: 45 },
    { exercise: "lunge", sets: 3, target: 10, restSec: 45 },
  ];

  it("mỗi bài một hiệp và không vượt thời lượng", () => {
    const short = shortVersion(items);
    expect(short.every((i) => i.sets === 1)).toBe(true);
    expect(short.length).toBeGreaterThan(0);
    expect(short.length).toBeLessThanOrEqual(items.length);
  });

  it("luôn có ít nhất một bài, kể cả khi thời lượng quá ngắn", () => {
    const short = shortVersion(items, 1);
    expect(short).toHaveLength(1);
    expect(short[0].exercise).toBe("squat");
  });

  it("giữ thứ tự bài của buổi gốc", () => {
    const short = shortVersion(items);
    expect(short.map((i) => i.exercise)).toEqual(items.slice(0, short.length).map((i) => i.exercise));
  });

  it("mặc định là 10 phút", () => {
    expect(SHORT_MINUTES).toBe(10);
  });
});

describe("dải lịch tuần", () => {
  it("tuần bắt đầu từ thứ Hai, 7 ngày liên tiếp", () => {
    const dates = weekDates("2026-12-06"); // Chủ nhật
    expect(dates[0]).toBe("2026-11-30");
    expect(dates[6]).toBe("2026-12-06");
    expect(dates).toHaveLength(7);
  });

  it("lùi và tiến theo tuần", () => {
    expect(weekDates("2026-12-06", 1)[0]).toBe("2026-12-07");
    expect(weekDates("2026-12-06", -1)[0]).toBe("2026-11-23");
  });

  it("nhãn khoảng và tiêu đề ngày", () => {
    expect(rangeLabel(weekDates("2026-12-06"))).toBe("30/11 – 6/12");
    expect(formatDayHeader("2026-12-05")).toBe("THỨ BẢY, 5 THÁNG 12");
  });

  it("ưu tiên đã tập, rồi nghỉ, rồi có lịch; quá hạn thì là lỡ lịch", () => {
    expect(dayStatus("2026-12-05", "2026-12-06", { done: true, planned: true, rest: false })).toBe("done");
    expect(dayStatus("2026-12-05", "2026-12-06", { done: false, planned: false, rest: true })).toBe("rest");
    expect(dayStatus("2026-12-05", "2026-12-06", { done: false, planned: true, rest: false })).toBe("missed");
    expect(dayStatus("2026-12-07", "2026-12-06", { done: false, planned: true, rest: false })).toBe("planned");
    expect(dayStatus("2026-12-07", "2026-12-06", { done: false, planned: false, rest: false })).toBe("none");
  });
});

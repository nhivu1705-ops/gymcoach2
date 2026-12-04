import { describe, expect, it } from "vitest";
import { DEFAULT_REMINDER, formatTime, isReminderPref, parseTime, reminderState } from "@/lib/reminder/reminder";

// Thứ Hai 2026-12-07 (getDay() = 1)
const monday = (h: number, m: number) => new Date(2026, 11, 7, h, m);

describe("reminderState", () => {
  const on = { ...DEFAULT_REMINDER, enabled: true, hour: 18, minute: 30, days: [1] };
  it("tắt thì luôn off", () => {
    expect(reminderState({ ...on, enabled: false }, monday(20, 0), false)).toBe("off");
  });
  it("ngoài lịch thì off", () => {
    expect(reminderState({ ...on, days: [3] }, monday(20, 0), false)).toBe("off");
  });
  it("đã tập hôm nay thì done dù quá giờ", () => {
    expect(reminderState(on, monday(20, 0), true)).toBe("done");
  });
  it("trước giờ thì waiting, đúng giờ thì due", () => {
    expect(reminderState(on, monday(18, 29), false)).toBe("waiting");
    expect(reminderState(on, monday(18, 30), false)).toBe("due");
  });
});

describe("isReminderPref", () => {
  it("nhận cấu hình đúng và từ chối giá trị sai", () => {
    expect(isReminderPref(DEFAULT_REMINDER)).toBe(true);
    expect(isReminderPref({ ...DEFAULT_REMINDER, hour: 24 })).toBe(false);
    expect(isReminderPref({ ...DEFAULT_REMINDER, days: [7] })).toBe(false);
    expect(isReminderPref(null)).toBe(false);
  });
});

describe("giờ HH:MM", () => {
  it("đọc và định dạng khớp nhau", () => {
    expect(parseTime("06:05")).toEqual({ hour: 6, minute: 5 });
    expect(formatTime(6, 5)).toBe("06:05");
  });
  it("từ chối giờ sai", () => {
    expect(parseTime("25:00")).toBeNull();
    expect(parseTime("18:60")).toBeNull();
    expect(parseTime("abc")).toBeNull();
  });
});

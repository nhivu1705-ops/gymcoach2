import { describe, expect, it } from "vitest";
import {
  currentStreak,
  formSeries,
  isSessionRecord,
  localDateKey,
  loadHistory,
  longestStreak,
  progressionFor,
  progressionTargets,
  saveSession,
  summarizeSession,
  topFaultsAcross,
  trainedDays,
  weekStatus,
  type SessionRecord,
} from "@/lib/progress/history";
import type { StorageLike } from "@/lib/storage";

const at = (y: number, m: number, d: number, h = 9) => new Date(y, m - 1, d, h).toISOString();

function session(id: string, startedAt: string, sets: Partial<SessionRecord["sets"][number]>[]): SessionRecord {
  return {
    id,
    startedAt,
    endedAt: startedAt,
    goal: "base",
    sets: sets.map((s, i) => ({
      exercise: "squat",
      setNumber: i + 1,
      targetReps: 8,
      validReps: 8,
      totalAttempts: 8,
      feeling: null,
      faultCounts: {},
      ...s,
    })),
  };
}

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe("lưu lịch sử", () => {
  it("lưu và đọc lại đúng buổi tập", () => {
    const store = memory();
    const rec = session("a", at(2026, 12, 1), [{ validReps: 7, totalAttempts: 9, feeling: "hard" }]);
    expect(saveSession(rec, store)).toBe(true);
    expect(loadHistory(store)).toEqual([rec]);
    expect(isSessionRecord(rec)).toBe(true);
  });
  it("dữ liệu hỏng bị bỏ qua, không làm vỡ app", () => {
    const store = memory();
    store.setItem("gymcoach.history.v1", "{hỏng");
    expect(loadHistory(store)).toEqual([]);
    store.setItem("gymcoach.history.v1", JSON.stringify([{ id: 1 }]));
    expect(loadHistory(store)).toEqual([]);
  });
});

describe("tổng hợp buổi tập", () => {
  it("tính tỷ lệ form chuẩn và lỗi hay gặp", () => {
    const rec = session("a", at(2026, 12, 1), [
      { validReps: 6, totalAttempts: 8, faultCounts: { torso: 2 } },
      { validReps: 4, totalAttempts: 4 },
    ]);
    expect(summarizeSession(rec)).toEqual({ validTotal: 10, attemptTotal: 12, formPct: 83 });
    expect(topFaultsAcross([rec])[0]).toMatchObject({ exercise: "squat", id: "torso", count: 2 });
  });
});

describe("streak và lịch tuần", () => {
  const now = new Date(2026, 11, 3, 18); // Thứ Năm 3/12/2026
  it("streak tính từ hôm nay, và vẫn giữ nếu hôm nay chưa tập nhưng hôm qua có", () => {
    const days = new Set([localDateKey(new Date(2026, 11, 1)), localDateKey(new Date(2026, 11, 2))]);
    expect(currentStreak(days, now)).toBe(2);
    expect(currentStreak(new Set([localDateKey(new Date(2026, 11, 3))]), now)).toBe(1);
  });
  it("streak bị đứt khi bỏ một ngày", () => {
    const days = new Set([localDateKey(new Date(2026, 11, 1))]);
    expect(currentStreak(days, now)).toBe(0);
  });
  it("chuỗi dài nhất qua nhiều ngày", () => {
    const days = new Set(["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-10", "2026-11-11"]);
    expect(longestStreak(days)).toBe(3);
  });
  it("lịch tuần bắt đầu từ thứ Hai và đánh dấu đúng ngày", () => {
    const week = weekStatus(new Set([localDateKey(new Date(2026, 11, 1)), localDateKey(new Date(2026, 11, 3))]), now);
    expect(week.map((d) => d.labelKey)).toEqual(["wk.short.0", "wk.short.1", "wk.short.2", "wk.short.3", "wk.short.4", "wk.short.5", "wk.short.6"]);
    expect(week.filter((d) => d.done).map((d) => d.labelKey)).toEqual(["wk.short.1", "wk.short.3"]);
    expect(week.find((d) => d.isToday)?.labelKey).toBe("wk.short.3");
  });
  it("trained days gom theo ngày, không đếm trùng buổi trong cùng ngày", () => {
    const set = trainedDays([session("a", at(2026, 12, 1, 8), []), session("b", at(2026, 12, 1, 18), [])]);
    expect(set.size).toBe(1);
  });
});

describe("biểu đồ form", () => {
  it("lấy n buổi gần nhất, sắp cũ trước mới sau", () => {
    const list = [1, 2, 3].map((d) => session(`s${d}`, at(2026, 12, d), [{ validReps: d, totalAttempts: 10 }]));
    const series = formSeries(list, 2);
    expect(series.map((p) => p.pct)).toEqual([20, 30]);
  });
});

describe("gợi ý tăng độ khó", () => {
  it("cảm nhận Nhẹ ở hiệp cuối của bài thì gợi ý +2 rep", () => {
    const list = [session("a", at(2026, 12, 1), [{ targetReps: 8, feeling: "light" }])];
    expect(progressionFor(list, "squat")).toBe(10);
  });
  it("bài giữ tư thế tăng +10 giây", () => {
    const list = [session("a", at(2026, 12, 1), [{ exercise: "plank", targetReps: 20, feeling: "light" }])];
    expect(progressionFor(list, "plank")).toBe(30);
  });
  it("cảm nhận không phải Nhẹ thì không tăng", () => {
    const list = [session("a", at(2026, 12, 1), [{ feeling: "moderate" }])];
    expect(progressionFor(list, "squat")).toBeNull();
  });
  it("chỉ xét buổi gần nhất có bài đó", () => {
    const list = [
      session("old", at(2026, 11, 1), [{ feeling: "light" }]),
      session("new", at(2026, 12, 1), [{ feeling: "moderate" }, { exercise: "pushup", feeling: "light" }]),
    ];
    expect(progressionFor(list, "squat")).toBeNull();
    expect(progressionTargets(list)).toEqual({ pushup: 10 });
  });
  it("không vượt trần 50 rep và 180 giây", () => {
    expect(progressionFor([session("a", at(2026, 12, 1), [{ targetReps: 49, feeling: "light" }])], "squat")).toBe(50);
    expect(progressionFor([session("a", at(2026, 12, 1), [{ exercise: "plank", targetReps: 178, feeling: "light" }])], "plank")).toBe(180);
  });
});

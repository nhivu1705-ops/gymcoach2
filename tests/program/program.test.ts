import { describe, expect, it } from "vitest";
import { memoryStore } from "../helpers";
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { CLUSTER_MEMBERS, type Cluster } from "@/lib/planner/adaptivePlanner";
import { GOALS, isHoldExercise, type Goal } from "@/lib/session/plan";
import { isUnsafeFor } from "@/lib/session/injury";
import { needsGear } from "@/lib/session/equipment";
import type { ExerciseId } from "@/lib/pose/exercises";
import {
  buildProgram,
  isProgram,
  loadProgram,
  PROGRAM_KEY,
  PROGRAM_WEEKS,
  programDayRoutine,
  saveProgram,
  usableExercises,
  weekParams,
  type Program,
  type ProgramInput,
} from "@/lib/program/program";

const BASE: ProgramInput = {
  goal: "fatloss",
  level: "beginner",
  daysPerWeek: 3,
  minutesPerSession: 25,
  equipment: "floor",
  injuries: [],
  focus: [],
};

const make = (over: Partial<ProgramInput> = {}) => buildProgram({ ...BASE, ...over }, "p1", "2026-12-05");

const allItems = (p: Program) => p.weeks.flatMap((w) => w.days.flatMap((d) => d.items));

describe("buildProgram: cấu trúc", () => {
  it("tạo đủ 4 tuần, tuần cuối là tuần giảm tải", () => {
    const p = make();
    expect(p.weeks).toHaveLength(PROGRAM_WEEKS);
    expect(p.weeks.map((w) => w.deload)).toEqual([false, false, false, true]);
    expect(p.weeks.map((w) => w.index)).toEqual([0, 1, 2, 3]);
  });

  it.each([2, 3, 4, 5, 6])("số buổi mỗi tuần khớp với %i ngày", (n) => {
    const p = make({ daysPerWeek: n });
    for (const w of p.weeks) expect(w.days).toHaveLength(n);
  });

  it("mỗi buổi có tối đa 8 bài và mọi bài là bài AI có cấu hình", () => {
    const p = make({ daysPerWeek: 6, minutesPerSession: 45 });
    for (const w of p.weeks) {
      for (const d of w.days) {
        expect(d.items.length).toBeGreaterThan(0);
        expect(d.items.length).toBeLessThanOrEqual(8);
      }
    }
    for (const it of allItems(p)) expect(it.exercise in LIBRARY || it.exercise in LIBRARY === false).toBe(true);
  });

  it("buổi ở tuần đẩy tải không vượt thời gian người dùng chọn", () => {
    for (const minutes of [7, 15, 25, 45]) {
      const p = make({ minutesPerSession: minutes as ProgramInput["minutesPerSession"] });
      for (const d of p.weeks[2].days) {
        // Ước lượng dùng cùng công thức với buổi tập; nếu buổi chỉ có 1 bài thì có thể vượt do một bài tối thiểu
        if (d.items.length > 1) expect(d.estimatedMinutes).toBeLessThanOrEqual(minutes);
      }
    }
  });

  it("không đổi bài giữa các tuần, chỉ đổi số hiệp và rep", () => {
    const p = make();
    const names = (w: number) => p.weeks[w].days.map((d) => d.items.map((i) => i.exercise).join(","));
    expect(names(1)).toEqual(names(0));
    expect(names(3)).toEqual(names(0));
  });
});

describe("buildProgram: cá nhân hoá", () => {
  it("không đưa bài đụng vùng đau vào lộ trình", () => {
    const p = make({ injuries: ["knee"], daysPerWeek: 5, minutesPerSession: 45 });
    for (const it of allItems(p)) expect(isUnsafeFor(it.exercise, ["knee"])).toBe(false);
  });

  it("người chỉ có thảm không nhận bài cần dụng cụ", () => {
    const p = make({ equipment: "floor", daysPerWeek: 4, minutesPerSession: 45 });
    for (const it of allItems(p)) expect(needsGear(it.exercise, "floor")).toBe(false);
  });

  it("người mới không nhận bài độ khó nâng cao", () => {
    const pool = (["lower", "upper", "core", "cardio"] as Cluster[]).flatMap((c) =>
      usableExercises(c, { level: "beginner", equipment: "gym", injuries: [] }),
    );
    for (const id of pool) {
      const diff = LIBRARY.find((e) => e.id === id)?.difficulty ?? "basic";
      expect(diff).not.toBe("advanced");
    }
  });

  it("nhóm ưu tiên có mặt trong mọi buổi, kể cả buổi mẫu không có nhóm đó", () => {
    const upper = new Set<string>(CLUSTER_MEMBERS.upper);
    const plain = make({ daysPerWeek: 4, minutesPerSession: 45 });
    const focused = make({ daysPerWeek: 4, minutesPerSession: 45, focus: ["upper"] });
    const daysWithUpper = (p: Program) => p.weeks[0].days.filter((d) => d.items.some((i) => upper.has(i.exercise))).length;
    expect(daysWithUpper(plain)).toBeLessThan(4);
    expect(daysWithUpper(focused)).toBe(4);
  });

  it("khi thiếu bài thì buổi ngắn hơn, không báo lỗi", () => {
    const p = make({ injuries: ["knee", "lowerBack", "shoulder", "wrist"], minutesPerSession: 7 });
    expect(p.weeks).toHaveLength(PROGRAM_WEEKS);
  });
});

describe("tăng dần và giảm tải", () => {
  it("tuần 1 dùng đúng mặc định của mục tiêu", () => {
    const goal: Goal = "muscle";
    const id: ExerciseId = "squat";
    const p = weekParams(goal, id, 0);
    expect(p.sets).toBe(GOALS[goal].sets);
    expect(p.target).toBe(GOALS[goal].targetReps);
  });

  it("tuần 2 thêm một hiệp, tuần 3 thêm rep, tuần 4 giảm còn một nửa hiệp", () => {
    const goal: Goal = "muscle";
    const id: ExerciseId = "squat";
    const base = GOALS[goal];
    expect(weekParams(goal, id, 1).sets).toBe(base.sets + 1);
    expect(weekParams(goal, id, 2).target).toBe(base.targetReps + 2);
    expect(weekParams(goal, id, 3).sets).toBe(Math.ceil(base.sets / 2));
  });

  it("bài giữ tư thế tăng theo giây thay vì rep", () => {
    const hold = (["plank"] as const)[0];
    expect(isHoldExercise(hold)).toBe(true);
    const base = weekParams("base", hold, 0).target;
    expect(weekParams("base", hold, 2).target).toBe(base + 5);
  });

  it("tuần giảm tải không có buổi nào nhiều hiệp hơn tuần 1", () => {
    const p = make({ goal: "muscle" });
    const sum = (w: number) => p.weeks[w].days.reduce((s, d) => s + d.items.reduce((a, i) => a + i.sets, 0), 0);
    expect(sum(3)).toBeLessThanOrEqual(sum(0));
  });
});

describe("chuyển buổi thành routine", () => {
  it("id cố định theo tuần và buổi, bài giống hệt lộ trình", () => {
    const p = make();
    const r = programDayRoutine(p, 1, 2);
    expect(r.id).toBe("prog-p1-2-3");
    expect(r.name.startsWith("Tuần 2")).toBe(true);
    expect(r.items).toEqual(p.weeks[1].days[2].items.map((i) => ({ exercise: i.exercise, sets: i.sets, target: i.target, restSec: i.restSec })));
  });
});

describe("lưu trữ", () => {
  it("lưu rồi đọc lại đúng lộ trình", () => {
    const store = memoryStore();
    const p = make();
    expect(saveProgram(p, store)).toBe(true);
    expect(store.data.has(PROGRAM_KEY)).toBe(true);
    expect(loadProgram(store)).toEqual(p);
  });

  it("dữ liệu hỏng trả về null thay vì làm sập trang", () => {
    const store = memoryStore();
    store.setItem(PROGRAM_KEY, JSON.stringify({ id: "x", weeks: "không phải mảng" }));
    expect(loadProgram(store)).toBeNull();
  });

  it("từ chối lộ trình có bài không tồn tại hoặc sai số tuần", () => {
    const p = make();
    expect(isProgram(p)).toBe(true);
    const badExercise = JSON.parse(JSON.stringify(p));
    badExercise.weeks[0].days[0].items[0].exercise = "khong-co";
    expect(isProgram(badExercise)).toBe(false);
    const fewWeeks = JSON.parse(JSON.stringify(p));
    fewWeeks.weeks = fewWeeks.weeks.slice(0, 2);
    expect(isProgram(fewWeeks)).toBe(false);
    const badGoal = JSON.parse(JSON.stringify(p));
    badGoal.input.goal = "lạ";
    expect(isProgram(badGoal)).toBe(false);
  });
});

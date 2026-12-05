import { describe, expect, it } from "vitest";
import { workoutReducer, createWorkout, recordRep, topFaults, type WorkoutState, type SetStats } from "@/lib/session/workout";
import { buildSets, estimateMinutes, GOALS } from "@/lib/session/plan";

const stats = (validReps: number, totalAttempts = validReps, faultCounts: Record<string, number> = {}): SetStats => ({
  validReps,
  totalAttempts,
  faultCounts,
});

// Chạy một chuỗi sự kiện và trả về trạng thái sau cùng
const run = (state: WorkoutState, events: Parameters<typeof workoutReducer>[1][]) =>
  events.reduce((s, e) => workoutReducer(s, e), state);

describe("thứ tự bài trong buổi", () => {
  it("bài được chọn từ thư viện nằm đầu buổi khi truyền exercises", () => {
    const s = workoutReducer(createWorkout("base"), { type: "START", goal: "base", exercises: ["pushup", "squat"] });
    expect(s.sets[0].exercise).toBe("pushup");
    expect(s.sets[s.sets.length - 1].exercise).toBe("squat");
  });
});

describe("kế hoạch buổi tập", () => {
  it("Nền tảng: 2 hiệp × 8 rep cho mỗi bài, Squat trước Push-up", () => {
    const sets = buildSets("base");
    expect(sets).toHaveLength(4);
    expect(sets.map((s) => `${s.exercise}#${s.setNumber}`)).toEqual(["squat#1", "squat#2", "pushup#1", "pushup#2"]);
    expect(sets.every((s) => s.targetReps === 8)).toBe(true);
    expect(sets[sets.length - 1].isLast).toBe(true);
    expect(sets[0].isLast).toBe(false);
  });

  it("mỗi mục tiêu có số hiệp và thời gian nghỉ khác nhau", () => {
    expect(buildSets("fatloss")[0].targetReps).toBe(GOALS.fatloss.targetReps);
    expect(buildSets("muscle")).toHaveLength(8);
  });

  it("ước lượng thời lượng là số phút dương và tăng theo số hiệp", () => {
    const base = estimateMinutes(buildSets("base"));
    expect(base).toBeGreaterThan(0);
    expect(estimateMinutes(buildSets("muscle"))).toBeGreaterThan(base);
  });
});

describe("workoutReducer", () => {
  it("START đi từ kế hoạch sang đếm ngược vị trí, rồi sang đang tập", () => {
    let s = createWorkout("base");
    expect(s.stage).toBe("plan");
    s = run(s, [{ type: "START", goal: "base" }]);
    expect(s.stage).toBe("calibrate");
    s = run(s, [{ type: "CALIBRATED" }]);
    expect(s.stage).toBe("active");
  });

  it("kết thúc hiệp chuyển sang nghỉ, lưu tổng kết, và đếm nghỉ về 0 thì sang hiệp kế", () => {
    let s = run(createWorkout("base"), [{ type: "START", goal: "base" }, { type: "CALIBRATED" }]);
    s = run(s, [{ type: "SET_DONE", stats: stats(8, 9) }]);
    expect(s.stage).toBe("rest");
    expect(s.restLeft).toBe(GOALS.base.restSec);
    expect(s.records[0]).toMatchObject({ validReps: 8, totalAttempts: 9, exercise: "squat", setNumber: 1, feeling: null });

    for (let i = 0; i < GOALS.base.restSec; i++) s = workoutReducer(s, { type: "TICK" });
    expect(s.stage).toBe("calibrate");
    expect(s.cursor).toBe(1);
  });

  it("cảm nhận Nhẹ / Vừa sức / Nặng được gắn vào đúng hiệp vừa xong", () => {
    let s = run(createWorkout("base"), [{ type: "START", goal: "base" }, { type: "CALIBRATED" }, { type: "SET_DONE", stats: stats(8) }]);
    s = workoutReducer(s, { type: "FEEL", feeling: "hard" });
    expect(s.records[0].feeling).toBe("hard");
    s = run(s, [{ type: "SKIP_REST" }, { type: "CALIBRATED" }, { type: "SET_DONE", stats: stats(8) }]);
    s = workoutReducer(s, { type: "FEEL", feeling: "light" });
    expect(s.records.map((r) => r.feeling)).toEqual(["hard", "light"]);
  });

  it("ADD_REST cộng thêm giây nghỉ, không vượt MAX_REST_SEC", () => {
    let s = run(createWorkout("base"), [{ type: "START", goal: "base" }, { type: "CALIBRATED" }, { type: "SET_DONE", stats: stats(8) }]);
    s = workoutReducer(s, { type: "ADD_REST", seconds: 15 });
    expect(s.restLeft).toBe(GOALS.base.restSec + 15);
    s = workoutReducer({ ...s, restLeft: 295 }, { type: "ADD_REST", seconds: 15 });
    expect(s.restLeft).toBe(300);
  });

  it("hiệp cuối không có nghỉ tự động; SKIP_REST thì sang trạng thái done", () => {
    let s = run(createWorkout("base"), [{ type: "START", goal: "base" }]);
    for (let i = 0; i < 4; i++) {
      s = run(s, [{ type: "CALIBRATED" }, { type: "SET_DONE", stats: stats(8) }]);
      if (i < 3) s = run(s, [{ type: "SKIP_REST" }]);
    }
    expect(s.stage).toBe("rest");
    expect(s.restLeft).toBe(0);
    for (let i = 0; i < 5; i++) s = workoutReducer(s, { type: "TICK" });
    expect(s.stage).toBe("rest"); // không tự động kết thúc
    s = workoutReducer(s, { type: "SKIP_REST" });
    expect(s.stage).toBe("done");
    expect(s.records).toHaveLength(4);
  });

  it("bỏ qua sự kiện không hợp lệ với giai đoạn hiện tại", () => {
    const s = createWorkout("base");
    expect(workoutReducer(s, { type: "CALIBRATED" })).toBe(s);
    expect(workoutReducer(s, { type: "SET_DONE", stats: stats(8) })).toBe(s);
    expect(workoutReducer(s, { type: "SKIP_REST" })).toBe(s);
    expect(workoutReducer(s, { type: "FEEL", feeling: "light" })).toBe(s);
  });

  it("ABORT quay về kế hoạch và xoá các hiệp đã làm", () => {
    let s = run(createWorkout("fatloss"), [{ type: "START", goal: "fatloss" }, { type: "CALIBRATED" }, { type: "SET_DONE", stats: stats(12) }]);
    s = workoutReducer(s, { type: "ABORT" });
    expect(s.stage).toBe("plan");
    expect(s.records).toEqual([]);
    expect(s.goal).toBe("fatloss");
  });
});

describe("Form trước, số sau", () => {
  it("rep chưa đủ sâu được đếm vào lỗi 'depth' và không làm tăng số rep chuẩn", () => {
    const counts = recordRep({}, { reachedGoal: false, majorFaults: [], minorFaults: [] });
    expect(counts).toEqual({ depth: 1 });
  });

  it("gom lỗi nặng và nhẹ, sắp theo số lần, có nhãn tiếng Việt", () => {
    let c = recordRep({}, { reachedGoal: true, majorFaults: ["torso"], minorFaults: ["kneeCave"] });
    c = recordRep(c, { reachedGoal: true, majorFaults: ["torso"], minorFaults: [] });
    const s = { ...createWorkout("base"), records: [{ setIndex: 0, exercise: "squat" as const, setNumber: 1, feeling: null, weightKg: null, rir: null, validReps: 0, totalAttempts: 2, faultCounts: c }] };
    const top = topFaults(s.records);
    expect(top[0]).toMatchObject({ id: "torso", count: 2, label: "Lưng cúi quá nhiều" });
    expect(top[1]).toMatchObject({ id: "kneeCave", count: 1, label: "Chụm gối" });
  });
});

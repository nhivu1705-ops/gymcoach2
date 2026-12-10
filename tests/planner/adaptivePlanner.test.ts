import { describe, expect, it } from "vitest";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { BLOCK_WEEKS, blockOf, CLUSTER_MEMBERS, planDaily, type Cluster, type PlanInput } from "@/lib/planner/adaptivePlanner";
import { DEFAULT_DAILY_CONTEXT, type DailyContext } from "@/lib/planner/daily-context";
import { needsGear } from "@/lib/session/equipment";
import { isUnsafeFor } from "@/lib/session/injury";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";

const HOUR = 3600_000;
// 4/12/2026 09:00 giờ địa phương, cố định để test không phụ thuộc ngày chạy
const NOW = new Date(2026, 11, 4, 9, 0);

function set(exercise: ExerciseId, feeling: SessionSet["feeling"] = null): SessionSet {
  return { exercise, setNumber: 1, targetReps: 8, validReps: 8, totalAttempts: 8, feeling, faultCounts: {} };
}

function session(hoursAgo: number, exercises: readonly ExerciseId[], feeling: SessionSet["feeling"] = null, at: Date = NOW): SessionRecord {
  const start = new Date(at.getTime() - hoursAgo * HOUR);
  return {
    id: `${hoursAgo}-${exercises.join("")}`,
    startedAt: start.toISOString(),
    endedAt: new Date(start.getTime() + 20 * 60_000).toISOString(),
    goal: "base",
    sets: exercises.map((e) => set(e, feeling)),
  };
}

function input(overrides: Partial<PlanInput> = {}, ctx: Partial<DailyContext> = {}): PlanInput {
  return {
    history: [],
    now: NOW,
    goal: "base",
    injuries: [],
    context: { ...DEFAULT_DAILY_CONTEXT, ...ctx },
    isEnabled: () => true,
    ...overrides,
  };
}

const clusterOfId = (id: ExerciseId): Cluster | undefined =>
  (Object.keys(CLUSTER_MEMBERS) as Cluster[]).find((c) => CLUSTER_MEMBERS[c].includes(id));

describe("nhóm cơ và điểm phục hồi", () => {
  it("mỗi bài AI thuộc đúng một cụm", () => {
    const flat = (Object.keys(CLUSTER_MEMBERS) as Cluster[]).flatMap((c) => [...CLUSTER_MEMBERS[c]]);
    expect([...flat].sort()).toEqual(Object.keys(EXERCISES).sort());
    expect(new Set(flat).size).toBe(flat.length);
  });

  it("chưa có lịch sử thì chọn cụm đầu tiên theo thứ tự cố định", () => {
    const plan = planDaily(input());
    expect(plan.primary).toBe("lower");
    expect(plan.focusLabel).toBe("Chân & Mông");
    expect(plan.reason).toContain("Chân & Mông");
  });

  it("người chưa có lịch sử nào được gọi là buổi đầu, không nói là tuần này chưa tập", () => {
    const plan = planDaily(input());
    expect(plan.reason).toContain("Buổi đầu của bạn");
    expect(plan.reason).not.toContain("Tuần này bạn chưa tập");
  });

  it("cụm vừa tập trong 24 giờ không được chọn", () => {
    const plan = planDaily(input({ history: [session(3, ["squat", "lunge"])] }));
    expect(plan.primary).not.toBe("lower");
    expect(plan.items.every((it) => clusterOfId(it.exercise) !== "lower")).toBe(true);
  });

  it("bỏ qua lịch sử cũ hơn cửa sổ 7 ngày khi tính tải", () => {
    const old = session(24 * 20, ["squat", "squat", "lunge"]);
    const plan = planDaily(input({ history: [old] }));
    expect(plan.primary).toBe("lower");
  });
});

describe("ngày nặng và thể trạng", () => {
  it("hôm qua tập nặng thì hôm nay giảm số hiệp và ghi lý do", () => {
    const yesterday = new Date(2026, 11, 3, 18, 0);
    const heavy = session(15, ["squat", "lunge", "glute-bridge", "wall-sit", "romanian-deadlift", "donkey-kick", "side-leg-raise", "sumo-squat", "step-up"], "hard", yesterday);
    const plan = planDaily(input({ history: [heavy] }));
    expect(plan.items.every((it) => it.setsEach <= 2)).toBe(true);
    expect(plan.reason).toContain("giảm nhẹ số hiệp");
  });

  it("hơi mệt thì rep thấp hơn và hiệp ít hơn so với bình thường", () => {
    const normal = planDaily(input({}, { energy: "normal", focusOverride: "lower" }));
    const tired = planDaily(input({}, { energy: "low", focusOverride: "lower" }));
    expect(tired.items.every((it) => it.setsEach <= 2)).toBe(true);
    const sameIds = normal.items.find((it) => tired.items.some((t) => t.exercise === it.exercise));
    const tiredSame = tired.items.find((t) => t.exercise === sameIds?.exercise);
    expect(tiredSame!.targetReps).toBeLessThan(sameIds!.targetReps);
  });

  it("sung sức thì rep cao hơn bình thường", () => {
    const normal = planDaily(input({}, { energy: "normal", focusOverride: "lower" }));
    const strong = planDaily(input({}, { energy: "high", focusOverride: "lower" }));
    const first = normal.items[0];
    const match = strong.items.find((t) => t.exercise === first.exercise);
    expect(match!.targetReps).toBeGreaterThanOrEqual(first.targetReps);
  });
});

describe("dụng cụ, vùng đau và bài bị tắt", () => {
  it("không dụng cụ thì không đưa bài cần tạ vào buổi", () => {
    const plan = planDaily(input({}, { equipment: "none", focusOverride: "full" }));
    expect(plan.items.length).toBeGreaterThan(0);
    for (const it of plan.items) expect(needsGear(it.exercise, "floor")).toBe(false);
    expect(plan.notes.some((n) => n.includes("cần dụng cụ"))).toBe(true);
  });

  it("có dụng cụ thì các bài tạ vẫn có thể xuất hiện", () => {
    const plan = planDaily(input({}, { equipment: "dumbbell", focusOverride: "upper" }));
    expect(plan.pool).toEqual(expect.arrayContaining(["bicep-curl", "overhead-press"]));
  });

  it("vùng đau đầu gối thì không có bài nào đụng đầu gối", () => {
    const plan = planDaily(input({ injuries: ["knee"] }, { focusOverride: "full" }));
    expect(plan.items.length).toBeGreaterThan(0);
    for (const it of plan.items) expect(isUnsafeFor(it.exercise, ["knee"])).toBe(false);
    expect(plan.notes.some((n) => n.includes("đầu gối"))).toBe(true);
  });

  it("bài bị admin tắt không bao giờ được chọn", () => {
    const plan = planDaily(input({ isEnabled: (id) => id !== "squat" && id !== "lunge" }, { focusOverride: "lower" }));
    expect(plan.items.some((it) => it.exercise === "squat" || it.exercise === "lunge")).toBe(false);
  });

  it("không còn bài nào thì buổi trống và có ghi chú", () => {
    const plan = planDaily(input({ isEnabled: () => false }));
    expect(plan.items).toEqual([]);
    expect(plan.sets).toEqual([]);
    expect(plan.notes.join(" ")).toContain("Không còn bài nào");
  });
});

describe("thời lượng", () => {
  it.each([10, 20, 30] as const)("buổi %i phút không vượt ngân sách và không quá lỏng", (minutes) => {
    const plan = planDaily(input({}, { durationMinutes: minutes, focusOverride: "full" }));
    const budget = minutes * 60;
    expect(plan.totalSec).toBeLessThanOrEqual(budget);
    expect(plan.totalSec).toBeGreaterThanOrEqual(budget * 0.8);
    expect(plan.totalMinutes).toBe(Math.ceil(plan.totalSec / 60));
  });

  it("số giây trong kế hoạch khớp với danh sách hiệp", () => {
    const plan = planDaily(input({}, { focusOverride: "lower", durationMinutes: 20 }));
    expect(plan.sets.length).toBe(plan.items.reduce((s, it) => s + it.setsEach, 0));
    expect(plan.sets[plan.sets.length - 1]?.isLast).toBe(true);
  });
});

describe("trọng tâm và xoay vòng", () => {
  it("chọn trọng tâm thủ công thì mọi bài thuộc cụm đó", () => {
    const plan = planDaily(input({}, { focusOverride: "upper" }));
    expect(plan.items.length).toBeGreaterThan(0);
    for (const it of plan.items) expect(clusterOfId(it.exercise)).toBe("upper");
    expect(plan.focusLabel).toBe("Tay & Vai");
  });

  it("toàn thân xen kẽ đủ bốn cụm khi buổi đủ dài", () => {
    const plan = planDaily(input({}, { focusOverride: "full", durationMinutes: 30 }));
    const covered = new Set(plan.items.map((it) => clusterOfId(it.exercise)));
    expect(covered.size).toBe(4);
  });

  it("bài được chọn từ thư viện đứng đầu buổi", () => {
    const plan = planDaily(input({ pinned: "plank" }, { focusOverride: "lower" }));
    expect(plan.items[0].exercise).toBe("plank");
  });

  it("đổi variant thì ra tổ hợp bài khác trong cùng nhóm", () => {
    const a = planDaily(input({ variant: 0 }, { focusOverride: "lower", durationMinutes: 10 }));
    const b = planDaily(input({ variant: 1 }, { focusOverride: "lower", durationMinutes: 10 }));
    expect(a.items[0].exercise).not.toBe(b.items[0].exercise);
  });
});

describe("dự kiến những ngày tới", () => {
  it("có đúng 7 ngày và nhãn cố định", () => {
    const plan = planDaily(input());
    expect(plan.upcoming.map((u) => u.label)).toEqual(["Ngày mai", "Ngày kia", "Ngày sau nữa", "Ngày thứ 4", "Ngày thứ 5", "Ngày thứ 6", "Ngày thứ 7"]);
  });

  it("ngày nghỉ không có bài, ngày tập có danh sách bài", () => {
    const plan = planDaily(input());
    for (const u of plan.upcoming) {
      if (u.cluster === null) expect(u.exercises).toEqual([]);
      else expect(u.exercises.length).toBeGreaterThan(0);
    }
  });

  it("sau ba ngày tập liền nhau thì xen một ngày nhẹ", () => {
    const plan = planDaily(input());
    const days = plan.upcoming;
    // Buổi hôm nay có tập thì tính vào chuỗi ngày tập liền nhau
    let streak = plan.items.length > 0 ? 1 : 0;
    for (const u of days) {
      if (u.cluster === null) { streak = 0; continue; }
      if (streak >= 3) {
        expect(u.light).toBe(true);
        expect(u.exercises.length).toBeLessThanOrEqual(2);
        streak = 0;
      } else {
        expect(u.light).toBe(false);
        streak += 1;
      }
    }
  });

  it("hai ngày liền nhau không xếp cùng một cụm", () => {
    const plan = planDaily(input({ history: [session(1, ["squat", "lunge"])] }));
    const [d1, d2] = plan.upcoming;
    if (d1.cluster && d2.cluster) expect(d1.cluster).not.toBe(d2.cluster);
  });

  it("cả bốn cụm vừa tập thì ngày mai ghi nghỉ chủ động", () => {
    const everything = session(2, ["squat", "pushup", "plank", "high-knees"]);
    const plan = planDaily(input({ history: [everything] }));
    expect(plan.upcoming[0].cluster).toBeNull();
    expect(plan.upcoming[0].title).toBe("Nghỉ chủ động");
  });
});

describe("tóm tắt tuần", () => {
  it("số ngày tập, nhẹ, nghỉ cộng lại bằng 7 và khớp với lịch dự kiến", () => {
    const plan = planDaily(input());
    const { trainingDays, lightDays, restDays, totalSets } = plan.week;
    expect(trainingDays + restDays).toBe(7);
    expect(lightDays).toBe(plan.upcoming.filter((u) => u.light).length);
    expect(totalSets).toBe(plan.upcoming.reduce((sum, u) => sum + u.sets, 0));
  });

  it("ngày nghỉ không có hiệp, ngày nhẹ ít hiệp hơn ngày thường", () => {
    const plan = planDaily(input());
    for (const u of plan.upcoming) {
      if (u.cluster === null) expect(u.sets).toBe(0);
      if (u.light) expect(u.sets).toBeLessThanOrEqual(u.exercises.length * 2);
    }
  });
});

describe("chu kỳ 4 tuần", () => {
  const weeksAgo = (n: number) => new Date(NOW.getTime() - n * 7 * 24 * HOUR);

  it("chưa có lịch sử thì là tuần 1, không tuần nhẹ", () => {
    expect(blockOf([], NOW)).toEqual({ week: 1, deload: false });
  });

  it("đếm tuần đã tập trước tuần này, tuần vắng không làm lệch chu kỳ", () => {
    // tập ở tuần trước và tuần trước nữa, bỏ một tuần, rồi tập thêm một tuần: 3 tuần trước đó
    const history = [session(0, ["squat"], null, weeksAgo(1)), session(0, ["squat"], null, weeksAgo(3))];
    expect(blockOf(history, NOW).week).toBe(3);
  });

  it("đến tuần thứ 4 của chu kỳ thì là tuần nhẹ", () => {
    const history = [1, 2, 3].map((n) => session(0, ["squat"], null, weeksAgo(n)));
    const block = blockOf(history, NOW);
    expect(block).toEqual({ week: BLOCK_WEEKS, deload: true });
    const plan = planDaily(input({ history }));
    expect(plan.sets.every((x) => x.setsTotal <= 2)).toBe(true);
  });

  it("mỗi bài hôm nay có mục tiêu cho đủ bốn tuần, tuần nhẹ thấp hơn tuần 3", () => {
    const plan = planDaily(input());
    expect(plan.blockTargets.length).toBe(plan.items.length);
    for (const b of plan.blockTargets) {
      expect(b.targets).toHaveLength(BLOCK_WEEKS);
      expect(b.targets[BLOCK_WEEKS - 1]).toBeLessThan(b.targets[2]);
      expect(b.targets[1]).toBeGreaterThanOrEqual(b.targets[0]);
    }
  });
});

describe("hồ sơ từ bảng hỏi", () => {
  it("số buổi dự kiến không vượt số ngày tập mỗi tuần đã khai báo", () => {
    const plan = planDaily(input({ profile: { level: "intermediate", daysPerWeek: 2 } }));
    expect(plan.items.length).toBeGreaterThan(0);
    // hôm nay đã là một buổi, nên trong 7 ngày tới chỉ còn một buổi nữa
    expect(plan.week.trainingDays).toBeLessThanOrEqual(1);
  });

  it("người mới không được vượt hai hiệp mỗi bài", () => {
    const plan = planDaily(input({ profile: { level: "beginner", daysPerWeek: 5 } }));
    expect(plan.sets.every((x) => x.setsTotal <= 2)).toBe(true);
  });

  it("không khai báo hồ sơ thì hành vi như cũ", () => {
    const plan = planDaily(input());
    expect(plan.upcoming).toHaveLength(7);
  });
});


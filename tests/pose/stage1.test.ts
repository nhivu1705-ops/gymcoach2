import { describe, expect, it } from "vitest";
import { createRepCounter, type RepFrame } from "@/lib/pose/repCounter";
import { createHoldCounter } from "@/lib/pose/hold";
import { EXERCISES, validateExercise } from "@/lib/pose/exercises";
import { LUNGE } from "@/lib/pose/exercises/lunge";
import { JUMPING_JACK } from "@/lib/pose/exercises/jumping-jack";
import { GLUTE_BRIDGE } from "@/lib/pose/exercises/glute-bridge";
import { PLANK } from "@/lib/pose/exercises/plank";
import { buildCustomSets, buildSets, targetOf } from "@/lib/session/plan";
import { createWorkout, workoutReducer } from "@/lib/session/workout";
import { armPose, bridgePose, legPose, pushupPose, squatPose } from "./fixtures";
import type { Point } from "@/lib/pose/math";

function run(cfg: Parameters<typeof createRepCounter>[0], frames: Point[][], dt = 100): RepFrame[] {
  const c = createRepCounter(cfg);
  return frames.map((lm, i) => c.update(lm, i * dt));
}
const last = (rs: RepFrame[]) => rs[rs.length - 1];

describe("cấu hình các bài mới", () => {
  it("tất cả bài đều hợp lệ", () => {
    for (const cfg of Object.values(EXERCISES)) expect(validateExercise(cfg), cfg.id).toEqual([]);
  });
  it("plank là bài giữ tư thế, các bài còn lại đếm rep", () => {
    expect(PLANK.mode).toBe("hold");
    expect(LUNGE.mode).toBeUndefined();
    expect(JUMPING_JACK.id).toBe("jumping-jack");
  });
});

describe("Lunge", () => {
  it("rep chuẩn khi gối trước gập đủ sâu và thân thẳng", () => {
    const knees = [180, 170, 150, 130, 100, 95, 100, 130, 150, 165, 180, 180, 180];
    const rs = run(LUNGE, knees.map((k) => legPose({ kneeL: k, kneeR: 180, lean: 5 })));
    expect(last(rs).validReps).toBe(1);
    expect(last(rs).totalAttempts).toBe(1);
  });
  it("thân đổ về trước là lỗi nặng, không cộng rep chuẩn", () => {
    const knees = [180, 150, 120, 95, 95, 95, 95, 120, 150, 180, 180, 180];
    const leans = [5, 10, 25, 45, 45, 45, 45, 30, 15, 5, 5, 5];
    const rs = run(LUNGE, knees.map((k, i) => legPose({ kneeL: k, kneeR: 180, lean: leans[i] })));
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(1);
  });
});

describe("Jumping jack (đếm theo tay)", () => {
  it("tay giơ cao rồi hạ xuống là một rep chuẩn", () => {
    const arms = [10, 40, 90, 150, 170, 170, 150, 90, 40, 10, 10, 10];
    const rs = run(JUMPING_JACK, arms.map((a) => armPose(a)));
    expect(last(rs).validReps).toBe(1);
  });
  it("tay chỉ giơ nửa chừng thì không đủ rep chuẩn", () => {
    const arms = [10, 60, 100, 100, 60, 10, 10, 10];
    const rs = run(JUMPING_JACK, arms.map((a) => armPose(a)));
    expect(last(rs).validReps).toBe(0);
  });
});

describe("Glute bridge", () => {
  it("nâng hông lên đủ cao rồi hạ xuống là một rep chuẩn", () => {
    const angles = [165, 150, 135, 120, 120, 135, 150, 165, 165, 165];
    const rs = run(GLUTE_BRIDGE, angles.map((a) => bridgePose(a)));
    expect(last(rs).validReps).toBe(1);
  });
  it("nâng chưa đủ cao thì không tính rep chuẩn", () => {
    const angles = [165, 150, 140, 140, 140, 140, 150, 165, 165, 165];
    const rs = run(GLUTE_BRIDGE, angles.map((a) => bridgePose(a)));
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(1);
  });
});

describe("Plank (đếm giây giữ đúng tư thế)", () => {
  const counter = () => createHoldCounter(PLANK);
  const straight = () => pushupPose({ elbow: 180, body: 178 }); // thân thẳng, nằm ngang
  it("giữ thẳng đủ 3 giây thì tính 3 giây chuẩn", () => {
    const c = counter();
    let r = c.update(straight(), 0);
    for (let i = 1; i <= 31; i++) r = c.update(straight(), i * 100);
    expect(r.validSeconds).toBe(3);
    expect(r.totalSeconds).toBe(3);
  });
  it("hông võng thì tạm dừng đồng hồ, tô đỏ hông và có câu nhắc", () => {
    const c = counter();
    c.update(straight(), 0);
    const sag = pushupPose({ elbow: 180, body: 150 });
    let r = c.update(sag, 100);
    for (let i = 2; i <= 20; i++) r = c.update(sag, i * 100);
    expect(r.validSeconds).toBe(0);
    expect(r.highlightJoints).toContain("hip");
    expect(r.cue).toContain("Siết bụng");
  });
  it("đứng thẳng (không nằm ngang) thì không tính giây", () => {
    const c = counter();
    const standing = squatPose({ knee: 180, lean: 0 });
    let r = c.update(standing, 0);
    for (let i = 1; i <= 20; i++) r = c.update(standing, i * 100);
    expect(r.inPosition).toBe(false);
    expect(r.validSeconds).toBe(0);
  });
});

describe("Tập nhanh", () => {
  it("tạo đúng số hiệp với mục tiêu tự chọn", () => {
    const sets = buildCustomSets("pushup", 3, 10, 30);
    expect(sets).toHaveLength(3);
    expect(sets.every((s) => s.targetReps === 10 && s.restSec === 30)).toBe(true);
    expect(sets[2].isLast).toBe(true);
  });
  it("giới hạn mục tiêu hợp lý, bài giữ tư thế nhận đơn vị giây", () => {
    expect(buildCustomSets("squat", 0, 0, 0)[0]).toMatchObject({ targetReps: 1, restSec: 0 });
    expect(buildCustomSets("plank", 1, 45, 30)[0].targetReps).toBe(45);
  });
  it("START với hiệp tự chọn dùng đúng các hiệp đó", () => {
    const custom = buildCustomSets("lunge", 2, 6, 40);
    const s = workoutReducer(createWorkout("base"), { type: "START", goal: "base", customSets: custom });
    expect(s.sets).toEqual(custom);
    expect(s.stage).toBe("calibrate");
  });
  it("mục tiêu theo mục tiêu buổi vẫn đúng cho bài rep và bài giữ", () => {
    expect(targetOf("base", "squat")).toBe(8);
    expect(targetOf("base", "plank")).toBe(20);
    expect(buildSets("base", ["plank"])[0].targetReps).toBe(20);
  });
});

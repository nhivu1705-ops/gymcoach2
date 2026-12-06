import { describe, expect, it } from "vitest";
import { createRepCounter, type RepFrame } from "@/lib/pose/repCounter";
import { createHoldCounter } from "@/lib/pose/hold";
import { EXERCISES, validateExercise } from "@/lib/pose/exercises";
import { LANDMARK_INDEX, type Side } from "@/lib/pose/landmarks";
import type { Point } from "@/lib/pose/math";
import { legPose, squatPose } from "./fixtures";

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (x: number, y: number, visibility = 1): Point => ({ x, y, visibility });
const add = (p: Point, v: { x: number; y: number }) => pt(p.x + v.x, p.y + v.y);
// Vector dài len, lệch khỏi phương thẳng đứng hướng lên một góc deg (cùng quy ước với fixtures)
const vec = (len: number, deg: number) => ({ x: len * Math.sin(rad(deg)), y: -len * Math.cos(rad(deg)) });
const blank = () => Array.from({ length: 33 }, () => pt(0, 0, 0));
const SIDES: Side[] = ["left", "right"];
function put(lm: Point[], joint: keyof typeof LANDMARK_INDEX, side: Side, p: Point) {
  lm[LANDMARK_INDEX[joint][side]] = p;
}

/** Tay: góc khuỷu = elbow, độ lệch khuỷu ra trước = swing (đo bằng góc hông-vai-khuỷu). */
function armPose(elbow: number, swing = 0): Point[] {
  const lm = blank();
  const S = pt(0.5, 0.35);
  const H = pt(0.5, 0.6);
  const E = add(S, vec(0.2, 180 - swing));
  const W = add(E, vec(0.2, elbow + swing));
  for (const side of SIDES) {
    put(lm, "shoulder", side, S);
    put(lm, "hip", side, H);
    put(lm, "elbow", side, E);
    put(lm, "wrist", side, W);
  }
  return lm;
}

/** Tay dang ngang: góc hông-vai-cổ tay = abd. */
function lateralPose(abd: number): Point[] {
  const lm = blank();
  const S = pt(0.5, 0.35);
  const H = pt(0.5, 0.6);
  const W = add(S, vec(0.3, 180 - abd));
  for (const side of SIDES) {
    put(lm, "shoulder", side, S);
    put(lm, "hip", side, H);
    put(lm, "wrist", side, W);
  }
  return lm;
}

/** Gập hông: góc vai-hông-gối = hinge, góc hông-gối-cổ chân = knee. */
function hingePose(hinge: number, knee: number): Point[] {
  const lm = blank();
  const H = pt(0.5, 0.5);
  const K = add(H, vec(0.2, 180));
  const A = add(K, vec(0.2, knee));
  const S = add(H, vec(0.2, 180 - hinge));
  for (const side of SIDES) {
    put(lm, "shoulder", side, S);
    put(lm, "hip", side, H);
    put(lm, "knee", side, K);
    put(lm, "ankle", side, A);
  }
  return lm;
}

/** Đứng: góc vai-hông-cổ chân = ang (khi đá ngang), thân nghiêng lean. */
function sidePose(ang: number, lean = 0): Point[] {
  const lm = blank();
  const H = pt(0.5, 0.5);
  const S = add(H, vec(0.2, lean));
  const A = add(H, vec(0.3, ang));
  const K = add(H, vec(0.15, ang));
  for (const side of SIDES) {
    put(lm, "shoulder", side, S);
    put(lm, "hip", side, H);
    put(lm, "knee", side, K);
    put(lm, "ankle", side, A);
  }
  return lm;
}

/** Nằm ngửa nâng chân: góc vai-hông-cổ chân = 180 − beta (chân thẳng, beta = độ nâng so với sàn). */
function lyingPose(beta: number): Point[] {
  const lm = blank();
  const H = pt(0.5, 0.5);
  const S = add(H, { x: -0.2, y: 0 });
  const r = rad(beta);
  const A = pt(H.x + 0.3 * Math.cos(r), H.y - 0.3 * Math.sin(r));
  const K = pt(H.x + 0.15 * Math.cos(r), H.y - 0.15 * Math.sin(r));
  for (const side of SIDES) {
    put(lm, "shoulder", side, S);
    put(lm, "hip", side, H);
    put(lm, "knee", side, K);
    put(lm, "ankle", side, A);
  }
  return lm;
}

/** Chạy nâng gối: góc vai-hông-gối bên trái = left, bên phải = right. */
function highKneePose(left: number, right: number): Point[] {
  const lm = blank();
  const H = pt(0.5, 0.5);
  const S = add(H, vec(0.2, 0));
  const kneeAt = (a: number) => add(H, vec(0.3, a));
  put(lm, "shoulder", "left", S);
  put(lm, "hip", "left", H);
  put(lm, "knee", "left", kneeAt(left));
  put(lm, "shoulder", "right", S);
  put(lm, "hip", "right", H);
  put(lm, "knee", "right", kneeAt(right));
  return lm;
}

const run = (id: keyof typeof EXERCISES, frames: Point[][], dt = 100): RepFrame[] => {
  const c = createRepCounter(EXERCISES[id]);
  return frames.map((lm, i) => c.update(lm, i * dt));
};
const last = (rs: RepFrame[]) => rs[rs.length - 1];

describe("cấu hình 10 bài mới", () => {
  it("đều hợp lệ và có mã trùng với thư viện", () => {
    for (const id of ["bicep-curl", "overhead-press", "lateral-raise", "romanian-deadlift", "donkey-kick", "side-leg-raise", "sumo-squat", "wall-sit", "lying-leg-raise", "high-knees"] as const) {
      expect(validateExercise(EXERCISES[id]), id).toEqual([]);
    }
  });
});

describe("Cuốn tay (bicep curl)", () => {
  it("cuốn đủ lên và hạ xuống, khuỷu đứng yên bên thân: rep chuẩn", () => {
    const e = [175, 150, 120, 80, 45, 40, 80, 120, 150, 175, 175];
    expect(last(run("bicep-curl", e.map((x) => armPose(x)))).validReps).toBe(1);
  });
  it("khuỷu vung ra trước quá 35° là lỗi nặng: không tính rep chuẩn", () => {
    const e = [175, 150, 120, 80, 45, 40, 80, 120, 150, 175, 175];
    const rs = run("bicep-curl", e.map((x) => armPose(x, 45)));
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(1);
  });
});

describe("Đẩy vai (overhead press)", () => {
  it("hạ xuống sâu rồi đẩy thẳng tay: rep chuẩn", () => {
    const e = [175, 160, 140, 120, 100, 92, 90, 90, 100, 120, 140, 160, 170, 175, 175];
    expect(last(run("overhead-press", e.map((x) => armPose(x)))).validReps).toBe(1);
  });
  it("hạ chưa đủ sâu: không tính rep chuẩn", () => {
    const e = [175, 150, 120, 110, 110, 120, 160, 175, 175];
    expect(last(run("overhead-press", e.map((x) => armPose(x)))).validReps).toBe(0);
  });
});

describe("Dang tay ngang vai (lateral raise)", () => {
  it("dang đến ngang vai rồi hạ xuống: rep chuẩn", () => {
    const abd = [5, 20, 50, 85, 90, 85, 50, 20, 5, 5, 5];
    expect(last(run("lateral-raise", abd.map((a) => lateralPose(a)))).validReps).toBe(1);
  });
  it("vung tay quá 115° là lỗi nặng: không tính rep chuẩn", () => {
    const abd = [5, 20, 50, 90, 125, 125, 125, 125, 90, 50, 20, 5, 5, 5];
    const rs = run("lateral-raise", abd.map((a) => lateralPose(a)));
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(1);
  });
});

describe("Gập hông (Romanian deadlift)", () => {
  it("gập hông xuống, gối giữ hơi cong: rep chuẩn", () => {
    const hinge = [170, 160, 140, 115, 105, 110, 140, 160, 170, 170];
    expect(last(run("romanian-deadlift", hinge.map((h) => hingePose(h, 165)))).validReps).toBe(1);
  });
  it("gối gập quá nhiều (thành squat) là lỗi nặng", () => {
    const hinge = [170, 160, 140, 115, 105, 110, 140, 160, 170, 170];
    const rs = run("romanian-deadlift", hinge.map((h) => hingePose(h, 110)));
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(1);
  });
});

describe("Đá chân sau (donkey kick)", () => {
  it("thu gối rồi đá thẳng chân: rep chuẩn", () => {
    const knees = [90, 90, 120, 150, 170, 170, 150, 120, 90, 90, 90, 90, 90];
    expect(last(run("donkey-kick", knees.map((k) => legPose({ kneeL: k, kneeR: k })))).validReps).toBe(1);
  });
  it("không duỗi chân đủ: không tính rep chuẩn", () => {
    const knees = [90, 90, 110, 130, 130, 110, 90, 90, 90];
    expect(last(run("donkey-kick", knees.map((k) => legPose({ kneeL: k, kneeR: k })))).validReps).toBe(0);
  });
});

describe("Nâng chân ngang (side leg raise)", () => {
  it("đá ngang đủ rồi khép về: rep chuẩn", () => {
    const ang = [180, 170, 160, 140, 135, 140, 160, 175, 180, 180, 180];
    expect(last(run("side-leg-raise", ang.map((a) => sidePose(a)))).validReps).toBe(1);
  });
  it("nghiêng thân quá 10° là lỗi nặng", () => {
    const ang = [180, 170, 160, 140, 135, 140, 160, 175, 180, 180, 180];
    expect(last(run("side-leg-raise", ang.map((a) => sidePose(a, 15)))).validReps).toBe(0);
  });
});

describe("Sumo squat", () => {
  it("squat sâu với lưng thẳng: rep chuẩn", () => {
    const knees = [180, 170, 150, 130, 110, 95, 90, 95, 110, 130, 150, 165, 180, 180, 180];
    expect(last(run("sumo-squat", knees.map((k) => squatPose({ knee: k, lean: 10 })))).validReps).toBe(1);
  });
  it("lưng đổ về trước quá 45° là lỗi nặng", () => {
    const knees = [180, 170, 150, 130, 110, 95, 90, 95, 110, 130, 150, 165, 180, 180, 180];
    expect(last(run("sumo-squat", knees.map((k) => squatPose({ knee: k, lean: 60 })))).validReps).toBe(0);
  });
});

describe("Ngồi dựa tường (wall sit, đếm giây)", () => {
  const counter = () => createHoldCounter(EXERCISES["wall-sit"]);
  it("giữ đúng góc 80°–105° đủ 3 giây: tính 3 giây chuẩn", () => {
    const c = counter();
    let r = c.update(legPose({ kneeL: 90, kneeR: 90 }), 0);
    for (let i = 1; i <= 31; i++) r = c.update(legPose({ kneeL: 90, kneeR: 90 }), i * 100);
    expect(r.validSeconds).toBe(3);
  });
  it("đứng quá cao: dừng đồng hồ, tô đỏ gối và nhắc hạ hông", () => {
    const c = counter();
    c.update(legPose({ kneeL: 90, kneeR: 90 }), 0);
    let r = c.update(legPose({ kneeL: 130, kneeR: 130 }), 100);
    for (let i = 2; i <= 25; i++) r = c.update(legPose({ kneeL: 130, kneeR: 130 }), i * 100);
    expect(r.validSeconds).toBe(0);
    expect(r.cue).toBe("Hạ hông thấp hơn");
    expect(r.highlightJoints).toContain("knee");
  });
});

describe("Nâng chân nằm (lying leg raise)", () => {
  it("hạ chân thẳng rồi nâng vuông góc: rep chuẩn", () => {
    const beta = [0, 10, 30, 60, 80, 85, 80, 60, 30, 10, 0, 0];
    expect(last(run("lying-leg-raise", beta.map((b) => lyingPose(b)))).validReps).toBe(1);
  });
  it("chỉ nâng được một nửa: không tính rep chuẩn", () => {
    const beta = [0, 10, 30, 50, 60, 50, 30, 10, 0, 0];
    expect(last(run("lying-leg-raise", beta.map((b) => lyingPose(b)))).validReps).toBe(0);
  });
});

describe("Chạy nâng cao đùi (high knees)", () => {
  it("nâng từng gối lên ngang hông: mỗi lần là một rep", () => {
    const left = [180, 170, 140, 110, 85, 85, 110, 140, 170, 180, 180, 180];
    expect(last(run("high-knees", left.map((a) => highKneePose(a, 180)))).validReps).toBe(1);
  });
  it("nâng gối không đủ cao: không tính rep chuẩn", () => {
    const left = [180, 170, 150, 130, 120, 120, 130, 150, 170, 180];
    expect(last(run("high-knees", left.map((a) => highKneePose(a, 180)))).validReps).toBe(0);
  });
});

import { describe, expect, it } from "vitest";
import { checkCalibration, createCountdown } from "@/lib/pose/calibration";
import { squatPose, hideJoint, pt } from "./fixtures";

const SQUAT_JOINTS = ["shoulder", "hip", "knee", "ankle"] as const;

describe("checkCalibration", () => {
  it("sẵn sàng khi toàn thân nhìn rõ và nằm trong khung", () => {
    const r = checkCalibration(squatPose({ knee: 180 }), SQUAT_JOINTS);
    expect(r.ready).toBe(true);
    expect(r.hint).toBeNull();
  });

  it("chưa sẵn sàng khi thiếu cổ chân, và chỉ ra đúng khớp thiếu", () => {
    const r = checkCalibration(hideJoint(squatPose({ knee: 180 }), "ankle"), SQUAT_JOINTS);
    expect(r.ready).toBe(false);
    expect(r.missing).toEqual(["ankle"]);
    expect(r.hint).toContain("cổ chân");
  });

  it("độ tin cậy dưới ngưỡng coi như khớp bị khuất", () => {
    const lm = squatPose({ knee: 180 });
    for (const side of [11, 12]) lm[side] = { ...lm[side], visibility: 0.3 };
    const r = checkCalibration(lm, ["shoulder"]);
    expect(r.missing).toEqual(["shoulder"]);
  });

  it("khớp sát hoặc ra ngoài mép khung là chưa sẵn sàng", () => {
    const lm = squatPose({ knee: 180 });
    lm[27] = pt(-0.1, 0.9); // cổ chân trái ra ngoài khung
    lm[28] = pt(-0.1, 0.9);
    const r = checkCalibration(lm, ["ankle"]);
    expect(r.ready).toBe(false);
    expect(r.outOfFrame).toEqual(["ankle"]);
  });

  it("nhìn ngang chỉ cần một bên: một bên bị khuất vẫn đạt", () => {
    const lm = squatPose({ knee: 180 });
    for (const idx of [23, 25, 27]) lm[idx] = { ...lm[idx], visibility: 0 }; // bên trái khuất
    expect(checkCalibration(lm, ["hip", "knee", "ankle"]).ready).toBe(true);
  });
});

describe("createCountdown", () => {
  it("đếm 3-2-1 sau khi giữ vị trí đủ lâu, rồi kết thúc", () => {
    const c = createCountdown({ holdMs: 500, stepMs: 1000 });
    const seen: Array<3 | 2 | 1 | null> = [];
    let phase = "";
    for (let t = 0; t <= 4000; t += 100) {
      const f = c.update(true, t);
      phase = f.phase;
      if (f.count !== null && seen[seen.length - 1] !== f.count) seen.push(f.count);
    }
    expect(seen).toEqual([3, 2, 1]);
    expect(phase).toBe("done");
  });

  it("rời vị trí trong lúc đếm thì hủy và phải giữ lại đủ holdMs mới đếm tiếp", () => {
    const c = createCountdown({ holdMs: 300, stepMs: 1000 });
    expect(c.update(true, 0).phase).toBe("searching");
    expect(c.update(true, 300).count).toBe(3);
    expect(c.update(false, 500)).toEqual({ phase: "searching", count: null });
    expect(c.update(true, 600).phase).toBe("searching"); // giữ lại từ 600
    expect(c.update(true, 900).count).toBe(3);
  });

  it("không bắt đầu đếm khi chưa giữ đủ holdMs", () => {
    const c = createCountdown({ holdMs: 800 });
    expect(c.update(true, 0).phase).toBe("searching");
    expect(c.update(true, 400).phase).toBe("searching");
    expect(c.update(true, 800).phase).toBe("countdown");
  });
});

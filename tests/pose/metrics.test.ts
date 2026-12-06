import { describe, expect, it } from "vitest";
import { measure, measureAll } from "@/lib/pose/metrics";
import { hideJoint, frontStancePose, squatPose } from "./fixtures";
import { SQUAT } from "@/lib/pose/exercises/squat";

describe("chỉ số chụm gối (ratio)", () => {
  const kneeGap = SQUAT.metrics.kneeGap;

  it("gối và cổ chân thẳng hàng thì tỉ lệ bằng 1", () => {
    expect(measure(kneeGap, frontStancePose(0))).toBeCloseTo(1, 6);
  });

  it("gối thu vào làm tỉ lệ nhỏ hơn 0.75 (ngưỡng chụm gối)", () => {
    // gối cách nhau 0.04, cổ chân cách nhau 0.10 → tỉ lệ 0.4
    expect(measure(kneeGap, frontStancePose(0.03))).toBeCloseTo(0.4, 6);
  });

  it("nhìn ngang chỉ thấy một bên thì không đo được", () => {
    expect(measure(kneeGap, hideJoint(frontStancePose(0), "ankle"))).toBeNull();
  });
});

describe("góc khớp trung bình qua các bên", () => {
  it("nhìn ngang, một bên khuất vẫn đo được bằng bên còn lại", () => {
    const lm = squatPose({ knee: 120 });
    for (const idx of [23, 25, 27]) lm[idx] = { ...lm[idx], visibility: 0 };
    expect(measure(SQUAT.metrics.primary, lm)).toBeCloseTo(120, 4);
  });

  it("thiếu hết một chuỗi khớp thì trả về null", () => {
    const lm = hideJoint(squatPose({ knee: 120 }), "knee");
    expect(measure(SQUAT.metrics.primary, lm)).toBeNull();
  });
});

describe("measureAll", () => {
  it("trả về đủ mọi khoá của cấu hình", () => {
    const values = measureAll(SQUAT.metrics, squatPose({ knee: 120, lean: 20 }));
    expect(Object.keys(values).sort()).toEqual(["heel", "kneeGap", "primary", "torso"]);
    expect(values.primary).toBeCloseTo(120, 4);
    expect(values.torso).toBeCloseTo(20, 4);
  });
});

import { describe, expect, it } from "vitest";
import { describeMetrics } from "@/lib/pose/debug";
import { SQUAT } from "@/lib/pose/exercises/squat";
import { hideJoint, squatPose } from "./fixtures";

describe("describeMetrics", () => {
  it("liệt kê đủ chỉ số với giá trị làm tròn 1 chữ số", () => {
    const rows = describeMetrics(SQUAT.metrics, squatPose({ knee: 120, lean: 20 }));
    const primary = rows.find((r) => r.key === "primary");
    expect(primary?.value).toBe("120.0");
    expect(rows.map((r) => r.key).sort()).toEqual(["heel", "kneeGap", "primary", "torso"]);
  });
  it("chỉ số không đo được hiện dấu gạch", () => {
    const rows = describeMetrics(SQUAT.metrics, hideJoint(squatPose({ knee: 120 }), "knee"));
    expect(rows.find((r) => r.key === "primary")?.value).toBe("—");
  });
});

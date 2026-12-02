import { describe, expect, it } from "vitest";
import { skeletonDots, skeletonSegments } from "@/lib/pose/skeleton";
import { hideJoint, squatPose } from "./fixtures";

describe("skeletonSegments", () => {
  it("vẽ đủ các đoạn khi thấy đủ khớp, không có đoạn nào đỏ khi không có lỗi", () => {
    const segs = skeletonSegments(squatPose({ knee: 120 }), []);
    // Squat không có khuỷu, cổ tay: 3 đoạn mỗi bên (hông-gối, gối-cổ chân, vai-hông) + 2 đoạn nối vai và hông
    expect(segs).toHaveLength(8);
    expect(segs.some((s) => s.faulty)).toBe(false);
  });

  it("đoạn nối khớp đang lỗi được đánh dấu đỏ, đoạn không liên quan vẫn xanh", () => {
    const segs = skeletonSegments(squatPose({ knee: 120 }), ["hip"]);
    const faulty = segs.filter((s) => s.faulty);
    expect(faulty.length).toBeGreaterThan(0);
    expect(faulty.every((s) => s.joints.includes("hip"))).toBe(true);
    const ankleSeg = segs.find((s) => s.joints[0] === "knee" && s.joints[1] === "ankle");
    expect(ankleSeg?.faulty).toBe(false);
  });

  it("bỏ qua đoạn có khớp bị khuất", () => {
    const segs = skeletonSegments(hideJoint(squatPose({ knee: 120 }), "ankle"), []);
    expect(segs.some((s) => s.joints.includes("ankle"))).toBe(false);
  });
});

describe("skeletonDots", () => {
  it("chấm đỏ đúng khớp đang lỗi", () => {
    const dots = skeletonDots(squatPose({ knee: 120 }), ["knee"]);
    expect(dots.filter((d) => d.faulty).every((d) => d.joint === "knee")).toBe(true);
    expect(dots.some((d) => d.faulty)).toBe(true);
  });
});

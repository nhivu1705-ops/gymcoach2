import { describe, expect, it } from "vitest";
import { adjustForInjuries, isUnsafeFor, isZoneList, toggleZone, zoneNames } from "@/lib/session/injury";
import { EXERCISES } from "@/lib/pose/exercises";

describe("bài có đụng vùng đau", () => {
  it("đánh dấu đúng bài theo vùng khai báo", () => {
    expect(isUnsafeFor("lunge", ["knee"])).toBe(true);
    expect(isUnsafeFor("pushup", ["wrist"])).toBe(true);
    expect(isUnsafeFor("glute-bridge", ["knee", "wrist", "lowerBack", "shoulder"])).toBe(false);
  });
});

describe("thay bài an toàn", () => {
  it("đầu gối: bước lunge được thay bằng nâng hông", () => {
    const r = adjustForInjuries(["lunge", "pushup"], ["knee"]);
    expect(r.exercises).toEqual(["glute-bridge", "pushup"]);
    expect(r.adjustments).toEqual([{ from: "lunge", to: "glute-bridge" }]);
  });
  it("cổ tay: chống đẩy và plank được thay bằng ngồi tựa tường và nâng chân ngang", () => {
    const r = adjustForInjuries(["pushup", "plank", "squat"], ["wrist"]);
    expect(r.exercises).toEqual(["wall-sit", "side-leg-raise", "squat"]);
    expect(r.adjustments.map((a) => a.from)).toEqual(["pushup", "plank"]);
    for (const id of r.exercises) expect(isUnsafeFor(id, ["wrist"]), id).toBe(false);
  });
  it("không thay bài trùng với bài đã có trong buổi", () => {
    const r = adjustForInjuries(["squat", "glute-bridge"], ["knee"]);
    expect(new Set(r.exercises).size).toBe(r.exercises.length);
    expect(r.exercises).not.toContain("squat");
  });
  it("mọi bài thay thế đều an toàn với các vùng đã chọn", () => {
    const zones = ["knee", "wrist", "lowerBack", "shoulder"] as const;
    const all = Object.keys(EXERCISES) as (keyof typeof EXERCISES)[];
    const r = adjustForInjuries(all, [...zones]);
    for (const id of r.exercises) expect(isUnsafeFor(id, [...zones]), id).toBe(false);
  });
  it("không có vùng nào thì giữ nguyên buổi và không tạo điều chỉnh", () => {
    const plan = ["squat", "pushup"] as const;
    const r = adjustForInjuries(plan, []);
    expect(r).toEqual({ exercises: ["squat", "pushup"], adjustments: [] });
  });
  it("không mutate đầu vào", () => {
    const plan = ["lunge", "pushup"] as ("lunge" | "pushup")[];
    adjustForInjuries(plan, ["knee"]);
    expect(plan).toEqual(["lunge", "pushup"]);
  });
});

describe("lưu và bật/tắt vùng", () => {
  it("bật/tắt giữ thứ tự cố định và không trùng", () => {
    let z = toggleZone([], "shoulder");
    z = toggleZone(z, "knee");
    expect(z).toEqual(["knee", "shoulder"]);
    expect(toggleZone(z, "knee")).toEqual(["shoulder"]);
  });
  it("kiểm tra danh sách lưu trữ: chỉ nhận mã vùng hợp lệ, không trùng", () => {
    expect(isZoneList(["knee", "lowerBack"])).toBe(true);
    expect(isZoneList(["knee", "knee"])).toBe(false);
    expect(isZoneList(["ankle"])).toBe(false);
    expect(isZoneList("knee")).toBe(false);
  });
  it("nhãn hiển thị ghép đúng tên ngắn", () => {
    expect(zoneNames(["wrist", "knee"])).toBe("đầu gối, cổ tay");
  });
});

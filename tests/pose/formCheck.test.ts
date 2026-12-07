import { describe, expect, it } from "vitest";
import { BASE_EXERCISES } from "@/lib/pose/exercises";
import { evaluateForm } from "@/lib/pose/formCheck";

const squat = BASE_EXERCISES.squat;
const torso = squat.faults.find((f) => f.id === "torso");

describe("kiểm tra kỹ thuật", () => {
  it("chưa thấy đủ khớp thì không chấm lỗi", () => {
    const r = evaluateForm(squat, { primary: 90, torso: 80 }, false);
    expect(r).toEqual({ status: "unseen", cues: [] });
  });

  it("thiếu chỉ số chính thì coi như chưa thấy", () => {
    const r = evaluateForm(squat, { primary: null, torso: 80 }, true);
    expect(r.status).toBe("unseen");
  });

  it("không có lỗi thì báo đạt", () => {
    const r = evaluateForm(squat, { primary: 90, torso: 30 }, true);
    expect(r.status).toBe("good");
    expect(r.cues).toHaveLength(0);
  });

  it("lỗi xảy ra thì trả về đúng câu nhắc của lỗi đó", () => {
    expect(torso).toBeDefined();
    const r = evaluateForm(squat, { primary: 90, torso: 60 }, true);
    expect(r.status).toBe("fix");
    expect(r.cues.map((c) => c.id)).toContain("torso");
    expect(r.cues.find((c) => c.id === "torso")?.cue).toBe(torso?.cue);
  });
});

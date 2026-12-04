import { describe, expect, it } from "vitest";
import { correctionTips, DRILL_FOR_FAULT } from "@/lib/coach/corrections";
import { DEFAULT_VOICE_PREF, isVoicePref, withPreset, clampPitch } from "@/lib/voice/prefs";
import { EXERCISES } from "@/lib/pose/exercises";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";

const set = (exercise: SessionSet["exercise"], faults: Record<string, number>): SessionSet => ({
  exercise, setNumber: 1, targetReps: 8, validReps: 5, totalAttempts: 8, feeling: null, faultCounts: faults,
});
const sess = (id: string, sets: SessionSet[]): SessionRecord => ({
  id, startedAt: new Date(2026, 11, 1, 9).toISOString(), endedAt: new Date(2026, 11, 1, 9, 20).toISOString(), goal: "base", sets,
});

describe("gợi ý sửa lỗi", () => {
  it("lỗi chụm gối của squat được gợi ý bài glute-bridge kèm câu nhắc", () => {
    const tips = correctionTips([sess("a", [set("squat", { kneeCave: 3 })])]);
    expect(tips).toHaveLength(1);
    expect(tips[0].drill).toBe("glute-bridge");
    expect(tips[0].label).toBe("Chụm gối");
    expect(tips[0].cue.length).toBeGreaterThan(5);
  });
  it("mọi bài sửa lỗi gợi ý đều có trong thư viện AI", () => {
    for (const v of Object.values(DRILL_FOR_FAULT)) expect(v.drill in EXERCISES).toBe(true);
  });
  it("không có lỗi thì không có gợi ý", () => {
    expect(correctionTips([sess("a", [set("squat", {})])])).toEqual([]);
  });
});

describe("tuỳ chọn giọng", () => {
  it("kiểm tra dữ liệu, chặn cao độ ngoài khoảng", () => {
    expect(isVoicePref(DEFAULT_VOICE_PREF)).toBe(true);
    expect(isVoicePref({ ...DEFAULT_VOICE_PREF, pitch: 3 })).toBe(false);
    expect(clampPitch(9)).toBe(1.5);
  });
  it("chọn kiểu nữ hoặc nam đổi cao độ và giữ tên giọng", () => {
    const m = withPreset({ ...DEFAULT_VOICE_PREF, voiceName: "Linh" }, "male");
    expect(m.pitch).toBeLessThan(1);
    expect(m.voiceName).toBe("Linh");
  });
});

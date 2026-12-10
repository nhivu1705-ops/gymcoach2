import { describe, expect, it } from "vitest";
import { estimateSessionKcal, sessionMinutes, MAX_SESSION_MINUTES } from "@/lib/session/calories";

const start = "2026-12-04T09:00:00.000Z";
const after = (min: number) => new Date(Date.parse(start) + min * 60_000).toISOString();

describe("ước tính calo buổi tập", () => {
  it("khớp công thức MET × kg × giờ với mức vừa sức", () => {
    // 3,5 × 70 kg × (20/60) giờ ≈ 82
    const kcal = estimateSessionKcal({ startedAt: start, endedAt: after(20), sets: [{ feeling: null }] }, 70);
    expect(kcal).toBe(82);
  });

  it("buổi nặng cảm nhận cao hơn buổi nhẹ cùng thời lượng", () => {
    const light = estimateSessionKcal({ startedAt: start, endedAt: after(20), sets: [{ feeling: "light" }] }, 70);
    const hard = estimateSessionKcal({ startedAt: start, endedAt: after(20), sets: [{ feeling: "hard" }] }, 70);
    expect(hard!).toBeGreaterThan(light!);
  });

  it("thiếu cân nặng, không có hiệp, hoặc buổi quá dài thì trả về null", () => {
    const base = { startedAt: start, endedAt: after(20), sets: [{ feeling: null }] };
    expect(estimateSessionKcal(base, null)).toBeNull();
    expect(estimateSessionKcal(base, 0)).toBeNull();
    expect(estimateSessionKcal({ ...base, sets: [] }, 70)).toBeNull();
    expect(estimateSessionKcal({ ...base, endedAt: after(MAX_SESSION_MINUTES + 1) }, 70)).toBeNull();
  });

  it("kết thúc trước khi bắt đầu thì không tính được thời lượng", () => {
    expect(sessionMinutes(start, start)).toBeNull();
    expect(sessionMinutes("khong-hop-le", after(5))).toBeNull();
  });
});

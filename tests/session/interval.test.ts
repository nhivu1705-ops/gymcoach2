import { describe, expect, it } from "vitest";
import { intervalSchedule, phaseAt, totalIntervalSeconds } from "@/lib/session/interval";

describe("lịch HIIT/Tabata", () => {
  it("40 giây làm, 20 giây nghỉ, 4 vòng: không nghỉ sau vòng cuối", () => {
    const phases = intervalSchedule({ workSec: 40, restSec: 20, rounds: 4 });
    expect(phases.map((p) => p.kind)).toEqual(["work", "rest", "work", "rest", "work", "rest", "work"]);
    expect(totalIntervalSeconds(phases)).toBe(4 * 40 + 3 * 20);
  });

  it("giới hạn giá trị vô lý về khoảng hợp lý", () => {
    const phases = intervalSchedule({ workSec: 1, restSec: 999, rounds: 100 });
    expect(phases[0].seconds).toBe(5);
    expect(phases.filter((p) => p.kind === "work")).toHaveLength(20);
    expect(phases[1].seconds).toBe(300);
  });

  it("nghỉ bằng 0 thì không tạo pha nghỉ", () => {
    const phases = intervalSchedule({ workSec: 30, restSec: 0, rounds: 3 });
    expect(phases.every((p) => p.kind === "work")).toBe(true);
  });

  it("xác định đúng pha và số giây còn lại tại mỗi thời điểm", () => {
    const phases = intervalSchedule({ workSec: 40, restSec: 20, rounds: 2 });
    expect(phaseAt(phases, 0)).toEqual({ phase: phases[0], index: 0, remaining: 40 });
    expect(phaseAt(phases, 45)).toEqual({ phase: phases[1], index: 1, remaining: 15 });
    expect(phaseAt(phases, 100)).toBeNull();
    expect(phaseAt(phases, -1)).toBeNull();
  });
});

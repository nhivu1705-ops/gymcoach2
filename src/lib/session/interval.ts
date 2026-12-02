// Lịch HIIT/Tabata: xen kẽ làm và nghỉ theo vòng. Hàm thuần, thời gian tính bằng giây.

export interface IntervalPhase {
  kind: "work" | "rest";
  /** Vòng thứ mấy, bắt đầu từ 1. */
  round: number;
  seconds: number;
}

export interface IntervalSpec {
  workSec: number;
  restSec: number;
  rounds: number;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n)));

/** Lịch đầy đủ: mỗi vòng có một pha làm, và nghỉ sau mọi vòng trừ vòng cuối. */
export function intervalSchedule(spec: IntervalSpec): IntervalPhase[] {
  const work = clamp(spec.workSec, 5, 300);
  const rest = clamp(spec.restSec, 0, 300);
  const rounds = clamp(spec.rounds, 1, 20);
  const phases: IntervalPhase[] = [];
  for (let r = 1; r <= rounds; r++) {
    phases.push({ kind: "work", round: r, seconds: work });
    if (r < rounds && rest > 0) phases.push({ kind: "rest", round: r, seconds: rest });
  }
  return phases;
}

export function totalIntervalSeconds(phases: readonly IntervalPhase[]): number {
  return phases.reduce((sum, p) => sum + p.seconds, 0);
}

/** Pha đang chạy sau `elapsedSec` giây, kèm số giây còn lại trong pha. Hết lịch thì trả về null. */
export function phaseAt(phases: readonly IntervalPhase[], elapsedSec: number): { phase: IntervalPhase; index: number; remaining: number } | null {
  if (elapsedSec < 0) return null;
  let start = 0;
  for (let i = 0; i < phases.length; i++) {
    const end = start + phases[i].seconds;
    if (elapsedSec < end) return { phase: phases[i], index: i, remaining: end - elapsedSec };
    start = end;
  }
  return null;
}

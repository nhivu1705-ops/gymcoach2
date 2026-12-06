// Gợi ý tạ cho bài sắp tập, dựa trên buổi gần nhất có bài đó. Hàm thuần.
// Quy tắc double progression: đạt đủ rep ở mọi hiệp và còn dư đủ RIR thì tăng một bước; có hiệp cạn sức thì giữ nguyên.
// Chuỗi hiển thị trong hàm này là tiếng Việt, vì lib không có khoá i18n riêng.
import type { ExerciseId } from "../pose/exercises";
import type { SessionRecord, SessionSet } from "./history";

/** Bước tăng tạ, kg. 2,5 kg là bước nhỏ nhất của đa số tạ đòn và tạ đĩa. */
export const LOAD_STEP_KG = 2.5;
/** RIR tối thiểu để được tăng tạ. Dưới mức này là đang sát giới hạn, nên giữ nguyên. */
export const RIR_TO_ADD_LOAD = 2;

export interface LoadAdvice {
  kind: "increase" | "hold";
  /** Tạ đề xuất cho hiệp tới, kg. */
  weightKg: number;
  /** Tạ của buổi gần nhất, kg. */
  lastKg: number;
  /** Số rep chuẩn thấp nhất của các hiệp ở tạ đó. */
  lastReps: number;
  targetReps: number;
  /** RIR thấp nhất đã ghi ở tạ đó, null nếu không ghi. */
  lastRir: number | null;
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Gợi ý tạ cho bài `exercise` với mục tiêu `targetReps` của hiệp tới. Null nếu chưa đủ dữ liệu. */
export function loadAdvice(sessions: readonly SessionRecord[], exercise: ExerciseId, targetReps: number): LoadAdvice | null {
  const latest = [...sessions]
    .filter((s) => s.sets.some((x) => x.exercise === exercise && isNum(x.weightKg)))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
  if (!latest) return null;

  const sets: SessionSet[] = latest.sets.filter((x) => x.exercise === exercise && isNum(x.weightKg));
  const lastKg = sets[sets.length - 1].weightKg as number;
  const atLast = sets.filter((x) => x.weightKg === lastKg);
  const lastReps = Math.min(...atLast.map((x) => x.validReps));
  const rirs = atLast.map((x) => x.rir).filter(isNum);
  const lastRir = rirs.length ? Math.min(...rirs) : null;

  const reachedAll = atLast.every((x) => x.validReps >= targetReps);
  // Sát giới hạn (RIR dưới ngưỡng) hoặc làm được quá ít rep: giữ tạ, không tăng
  const struggled = (lastRir !== null && lastRir < RIR_TO_ADD_LOAD) || atLast.some((x) => x.validReps < Math.ceil(targetReps / 2));
  const base = { lastKg, lastReps, targetReps, lastRir };

  if (reachedAll && (lastRir === null || lastRir >= RIR_TO_ADD_LOAD)) {
    return { kind: "increase", weightKg: round1(lastKg + LOAD_STEP_KG), ...base };
  }
  if (struggled) return { kind: "hold", weightKg: lastKg, ...base };
  return null;
}

/** Lý do một dòng, để hiện ngay dưới gợi ý. */
export function adviceReason(a: LoadAdvice): string {
  const rir = a.lastRir === null ? "" : `, còn dư ${a.lastRir} rep`;
  const got = `lần trước ${a.lastKg} kg, đạt ${a.lastReps}/${a.targetReps} rep${rir}`;
  return a.kind === "increase" ? `${got}. Thử ${a.weightKg} kg.` : `${got}. Giữ ${a.weightKg} kg cho chắc form.`;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

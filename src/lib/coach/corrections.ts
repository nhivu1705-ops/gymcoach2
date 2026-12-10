// Gợi ý bài sửa lỗi cho từng lỗi form hay gặp. Hàm thuần.
import { topFaultsAcross, type SessionRecord } from "../progress/history";
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import type { MessageKey } from "../i18n/i18n";

/** Bài nền giúp sửa từng loại lỗi, chọn theo cơ hay lỗi kéo theo. Mọi bài đều có trong thư viện AI. */
export const DRILL_FOR_FAULT: Record<string, { drill: ExerciseId; why: MessageKey }> = {
  kneeCave: { drill: "glute-bridge", why: "cor.why.kneeCave" },
  kneeBend: { drill: "glute-bridge", why: "cor.why.kneeBend" },
  sag: { drill: "plank", why: "cor.why.sag" },
  arch: { drill: "plank", why: "cor.why.arch" },
  torso: { drill: "plank", why: "cor.why.torso" },
  lean: { drill: "plank", why: "cor.why.lean" },
  swing: { drill: "lateral-raise", why: "cor.why.swing" },
  tooHigh: { drill: "lateral-raise", why: "cor.why.tooHigh" },
  high: { drill: "wall-sit", why: "cor.why.high" },
};

export interface CorrectionTip {
  exercise: ExerciseId;
  exerciseName: string;
  faultId: string;
  label: string;
  cue: string;
  count: number;
  drill: ExerciseId;
  drillName: string;
  /** Khoá dịch của lý do chọn bài sửa lỗi. */
  why: MessageKey;
}

/** Các lỗi hay gặp nhất, kèm câu nhắc và bài sửa lỗi gợi ý. */
export function correctionTips(sessions: readonly SessionRecord[], n = 3): CorrectionTip[] {
  const out: CorrectionTip[] = [];
  for (const f of topFaultsAcross(sessions, n * 2)) {
    const cfg = EXERCISES[f.exercise];
    const rule = cfg?.faults.find((x) => x.id === f.id);
    const mapped = DRILL_FOR_FAULT[f.id];
    if (!cfg || !rule || !mapped) continue;
    out.push({
      exercise: f.exercise,
      exerciseName: cfg.name,
      faultId: f.id,
      label: rule.label,
      cue: rule.cue,
      count: f.count,
      drill: mapped.drill,
      drillName: EXERCISES[mapped.drill].name,
      why: mapped.why,
    });
    if (out.length >= n) break;
  }
  return out;
}

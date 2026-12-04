// Gợi ý bài sửa lỗi cho từng lỗi form hay gặp. Hàm thuần.
import { topFaultsAcross, type SessionRecord } from "../progress/history";
import { EXERCISES, type ExerciseId } from "../pose/exercises";

/** Bài nền giúp sửa từng loại lỗi, chọn theo cơ hay lỗi kéo theo. Mọi bài đều có trong thư viện AI. */
export const DRILL_FOR_FAULT: Record<string, { drill: ExerciseId; why: string }> = {
  kneeCave: { drill: "glute-bridge", why: "Mông khoẻ giúp đầu gối không chụm vào trong." },
  kneeBend: { drill: "glute-bridge", why: "Hông và mông làm việc nhiều hơn, giảm gập gối quá mức." },
  sag: { drill: "plank", why: "Siết bụng và giữ thân thẳng là nền cho mọi bài." },
  arch: { drill: "plank", why: "Giữ thân thẳng giúp lưng không ưỡn quá mức." },
  torso: { drill: "plank", why: "Củng cố thân để giữ lưng thẳng khi tập." },
  lean: { drill: "plank", why: "Giữ thân thẳng và cân bằng hai bên." },
  swing: { drill: "lateral-raise", why: "Tập chậm, kiểm soát tay, không vung." },
  tooHigh: { drill: "lateral-raise", why: "Dừng tay ngang vai để giữ kiểm soát." },
  high: { drill: "wall-sit", why: "Tập ngồi tựa tường để quen tư thế đúng độ cao." },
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
  why: string;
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

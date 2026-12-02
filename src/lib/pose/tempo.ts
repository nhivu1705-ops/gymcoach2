// Kiểm soát tốc độ: pha hạ xuống phải đủ chậm để cơ được tác động. Hàm thuần, thời gian tính bằng ms.
import type { ExerciseId } from "./exercises";

/** Thời gian hạ tối thiểu (ms) của từng bài. Bài không có trong bảng thì không kiểm tra tốc độ. */
export const MIN_DESCENT_MS: Partial<Record<ExerciseId, number>> = {
  squat: 1500,
  pushup: 1500,
  lunge: 1500,
  "sumo-squat": 1500,
  "romanian-deadlift": 1800,
  "overhead-press": 1500,
  "bicep-curl": 1200,
};

export const TEMPO_CUE = "Hạ chậm lại để vào cơ";

export interface AngleSample {
  /** Thời điểm, ms. */
  t: number;
  /** Góc chính, độ. */
  angle: number;
}

/**
 * Thời lượng pha hạ: từ đỉnh (góc lớn nhất trước khi xuống sâu nhất) tới điểm thấp nhất.
 * Trả về null khi chưa đủ dữ liệu để đo.
 */
export function measureDescentMs(samples: readonly AngleSample[]): number | null {
  if (samples.length < 2) return null;
  let bottom = 0;
  for (let i = 1; i < samples.length; i++) if (samples[i].angle < samples[bottom].angle) bottom = i;
  if (bottom === 0) return null;
  let peak = 0;
  for (let i = 1; i <= bottom; i++) if (samples[i].angle > samples[peak].angle) peak = i;
  const ms = samples[bottom].t - samples[peak].t;
  return ms > 0 ? ms : null;
}

/** Nhắc chậm lại nếu pha hạ nhanh hơn ngưỡng của bài. Không nhắc khi chưa đo được hoặc bài không có ngưỡng. */
export function tempoCue(exerciseId: ExerciseId, descentMs: number | null): string | null {
  const min = MIN_DESCENT_MS[exerciseId];
  if (min === undefined || descentMs === null) return null;
  return descentMs < min ? TEMPO_CUE : null;
}

// Nhận diện bài tập từ một chuỗi frame landmark. Hàm thuần: không đọc camera, thời gian hay store.
// Ý tưởng: với mỗi bài đếm rep, đo chỉ số chính qua cả chuỗi và đếm số chu kỳ xuống–lên theo đúng
// ngưỡng của bài đó. Bài nào có nhiều chu kỳ rõ nhất thắng. Nếu hai bài gần ngang nhau (ví dụ chống
// đẩy và bench đều gập khuỷu) thì trả về null, vì đoán sai còn tệ hơn để người dùng tự chọn.
import { measure } from "./metrics";
import type { ExerciseConfig } from "./exercises/types";
import { visibleSide, type Landmarks } from "./landmarks";

/** Số chu kỳ xuống–lên tối thiểu để coi là đang tập bài đó. Một chu kỳ dễ bị nhiễu. */
export const MIN_CYCLES = 2;
/** Tỉ lệ frame đo được tối thiểu (khớp thấy đủ). Dưới mức này không kết luận. */
export const MIN_COVERAGE = 0.6;
/**
 * Nếu bài thứ hai có biên độ đạt tối thiểu tỉ lệ này so với bài đứng đầu (cùng số chu kỳ)
 * thì không phân biệt được và trả về null.
 */
export const AMBIGUITY_RATIO = 0.85;

export interface DetectionScore {
  id: string;
  cycles: number;
  /** Biên độ (max − min) của chỉ số chính, đơn vị theo chỉ số (độ hoặc tỉ lệ). */
  range: number;
  coverage: number;
}

/** Đếm chu kỳ: xuống khi dưới descendBelow, rồi lên khi vượt ascendAbove. */
export function countCycles(series: readonly number[], descendBelow: number, ascendAbove: number): number {
  let cycles = 0;
  let down = false;
  for (const v of series) {
    if (!down && v < descendBelow) down = true;
    else if (down && v > ascendAbove) {
      down = false;
      cycles += 1;
    }
  }
  return cycles;
}

/** Điểm của một bài trên chuỗi frame, hoặc null nếu bài không dùng được để nhận diện. */
export function scoreExercise(frames: readonly Landmarks[], ex: ExerciseConfig): DetectionScore | null {
  if (ex.mode === "hold") return null;
  const series: number[] = [];
  // Một frame chỉ tính khi đủ khớp bắt buộc của bài thấy rõ; nếu không, chỉ số chính có thể
  // đo ra số giả khi thiếu khớp (ví dụ thiếu cổ chân).
  let usable = 0;
  for (const lm of frames) {
    if (!ex.requiredJoints.every((j) => visibleSide(lm, j) !== null)) continue;
    usable += 1;
    const v = measure(ex.metrics.primary, lm);
    if (v !== null) series.push(v);
  }
  if (frames.length === 0) return null;
  const coverage = usable / frames.length;
  if (coverage < MIN_COVERAGE || series.length === 0) return null;
  const range = Math.max(...series) - Math.min(...series);
  return {
    id: ex.id,
    cycles: countCycles(series, ex.descendBelow, ex.ascendAbove),
    range,
    coverage,
  };
}

/** Bài được nhận diện, hoặc null khi chưa đủ chắc chắn. */
export function detectExercise(frames: readonly Landmarks[], candidates: readonly ExerciseConfig[]): DetectionScore | null {
  const scored = candidates
    .map((ex) => scoreExercise(frames, ex))
    .filter((s): s is DetectionScore => s !== null && s.cycles >= MIN_CYCLES)
    .sort((a, b) => b.cycles - a.cycles || b.range - a.range);
  if (scored.length === 0) return null;
  const [best, second] = scored;
  if (second && second.cycles === best.cycles && second.range >= best.range * AMBIGUITY_RATIO) return null;
  return best;
}

/**
 * Thêm một frame vào cửa sổ, giữ tối đa `size` frame mới nhất. Không đổi mảng đầu vào.
 * Dùng cho nhận diện liên tục: cửa sổ đủ dài để thấy ít nhất hai chu kỳ.
 */
export function pushWindow<T>(window: readonly T[], next: T, size: number): T[] {
  const out = [...window, next];
  return out.length > size ? out.slice(out.length - size) : out;
}

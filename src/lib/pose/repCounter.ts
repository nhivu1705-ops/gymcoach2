// Máy trạng thái đếm rep. Nhận landmarks từng frame, trả về trạng thái để UI hiển thị.
// Nguyên tắc "Form trước, số sau":
//   - validReps: rep đủ độ sâu và không có lỗi nặng. Đây là số hiển thị chính.
//   - totalAttempts: mọi lần thực hiện đủ dài, dùng cho tổng kết.
import type { ExerciseConfig, FaultRule } from "./exercises/types";
import { measureAll } from "./metrics";
import { JOINT_LABEL, type Joint, type Landmarks, visibleSide } from "./landmarks";
import { faultCuesOf, type FaultCue } from "./faultCues";

export interface RepCounterOptions {
  /** Hệ số làm mượt EMA cho góc chính, 0..1. Nhỏ hơn thì mượt hơn nhưng trễ hơn. */
  alpha?: number;
  /** Rep ngắn hơn ngưỡng này (ms) được coi là nhiễu và không tính. */
  minRepMs?: number;
  /**
   * Lỗi phải đúng liên tiếp bấy nhiêu khung hình mới được tính. Một khung hình nhiễu
   * (khớp rung, nhận diện sai) không được làm hỏng cả rep.
   */
  faultConfirmFrames?: number;
}

export interface RepSummary {
  /** Thứ tự lần thực hiện, tính cả rep chưa chuẩn. */
  index: number;
  valid: boolean;
  reachedGoal: boolean;
  minPrimary: number;
  durationMs: number;
  majorFaults: string[];
  minorFaults: string[];
}

export interface RepFrame {
  /** Đủ khớp để đo ở frame này. */
  visible: boolean;
  /** Câu hướng dẫn khi không đo được. */
  hint: string | null;
  phase: "up" | "down";
  validReps: number;
  totalAttempts: number;
  /** Mã các lỗi đang xảy ra trong rep hiện tại. */
  activeFaults: string[];
  /** Khớp cần tô đỏ trên khung xương. */
  highlightJoints: Joint[];
  /** Câu nhắc đầu tiên (lỗi nặng trước). Null khi không có gì cần nhắc. */
  cue: string | null;
  /** Mọi câu nhắc đang có, lỗi nặng trước. Dùng để đọc hết, không bỏ sót lỗi nào. */
  faultCues: FaultCue[];
  /** Rep vừa kết thúc ở frame này, nếu có. */
  completedRep: RepSummary | null;
}

type Stats = {
  min: Record<string, number>;
  max: Record<string, number>;
  /** Số khung hình liên tiếp đang vi phạm, theo id lỗi. */
  run: Record<string, number>;
  /** Lỗi đã vi phạm đủ liên tiếp trong rep này. */
  confirmed: Record<string, boolean>;
  /** Giá trị xấu nhất của mỗi lỗi trong rep, để nhắc kèm số đo. */
  worst: Record<string, number>;
};

function addStats(
  stats: Stats,
  values: Record<string, number | null>,
  faults: readonly FaultRule[],
  confirmFrames: number,
): void {
  for (const [key, v] of Object.entries(values)) {
    if (v === null) continue;
    stats.min[key] = Math.min(stats.min[key] ?? v, v);
    stats.max[key] = Math.max(stats.max[key] ?? v, v);
  }
  // Đếm lỗi theo khung hình; khung nào thiếu chỉ số thì coi như không vi phạm và reset chuỗi
  for (const f of faults) {
    const v = values[f.metric];
    const bad = v !== null && v !== undefined && (f.when === "above" ? v > f.threshold : v < f.threshold);
    stats.run[f.id] = bad ? (stats.run[f.id] ?? 0) + 1 : 0;
    if (bad && v !== null && v !== undefined) {
      const prev = stats.worst[f.id];
      stats.worst[f.id] = prev === undefined ? v : f.when === "above" ? Math.max(prev, v) : Math.min(prev, v);
    }
    if (stats.run[f.id] >= confirmFrames) stats.confirmed[f.id] = true;
  }
}

// Lỗi đã được xác nhận qua đủ khung hình liên tiếp trong rep
function triggeredFaults(faults: readonly FaultRule[], stats: Stats): FaultRule[] {
  return faults.filter((f) => stats.confirmed[f.id] === true);
}

export function createRepCounter(config: ExerciseConfig, opts: RepCounterOptions = {}) {
  const alpha = opts.alpha ?? 0.5;
  const minRepMs = opts.minRepMs ?? 500;
  const faultConfirmFrames = opts.faultConfirmFrames ?? 4;

  let phase: "up" | "down" = "up";
  let smoothed: number | null = null;
  let stats: Stats | null = null;
  let startedAt = 0;
  let validReps = 0;
  let totalAttempts = 0;

  function notVisibleHint(lm: Landmarks): string {
    const missing = config.requiredJoints.filter((j) => visibleSide(lm, j) === null);
    if (missing.length === 0) return "Đứng lùi ra để thấy toàn thân.";
    return `Chưa thấy rõ ${missing.map((j) => JOINT_LABEL[j]).join(", ")}.`;
  }

  function finishRep(t: number): RepSummary | null {
    if (!stats) return null;
    const duration = t - startedAt;
    if (duration < minRepMs) return null; // nhiễu, không tính vào bất kỳ số nào

    totalAttempts += 1;
    const minPrimary = stats.min.primary ?? Number.NaN;
    const reachedGoal = minPrimary <= config.goalAngle;
    const hit = triggeredFaults(config.faults, stats);
    const major = hit.filter((f) => f.severity === "major");
    const minor = hit.filter((f) => f.severity === "minor");
    const valid = reachedGoal && major.length === 0;
    if (valid) validReps += 1;

    return {
      index: totalAttempts,
      valid,
      reachedGoal,
      minPrimary,
      durationMs: duration,
      majorFaults: major.map((f) => f.id),
      minorFaults: minor.map((f) => f.id),
    };
  }

  return {
    update(lm: Landmarks, t: number): RepFrame {
      const values = measureAll(config.metrics, lm);
      const raw = values.primary;

      // Mất khớp giữa rep: huỷ rep đang dở, không tính vào số nào
      if (raw === null || raw === undefined) {
        phase = "up";
        stats = null;
        smoothed = null;
        return {
          visible: false,
          hint: notVisibleHint(lm),
          phase,
          validReps,
          totalAttempts,
          activeFaults: [],
          highlightJoints: [],
          cue: null,
          faultCues: [],
          completedRep: null,
        };
      }

      smoothed = smoothed === null ? raw : alpha * raw + (1 - alpha) * smoothed;
      let completedRep: RepSummary | null = null;

      if (phase === "up") {
        if (smoothed < config.descendBelow) {
          phase = "down";
          stats = { min: {}, max: {}, run: {}, confirmed: {}, worst: {} };
          startedAt = t;
          addStats(stats, values, config.faults, faultConfirmFrames);
        }
      } else if (stats) {
        addStats(stats, values, config.faults, faultConfirmFrames);
        if (smoothed > config.ascendAbove) {
          completedRep = finishRep(t);
          phase = "up";
          stats = null;
        }
      }

      // Lỗi đang diễn ra và câu nhắc (chỉ trong lúc đang trong rep)
      const active = phase === "down" && stats ? triggeredFaults(config.faults, stats) : [];
      const highlight = new Set<Joint>(active.flatMap((f) => f.highlight));

      // Đọc hết mọi lỗi đang có, không chỉ lỗi đầu tiên
      const faultCues = faultCuesOf(active, {
        worst: stats?.worst ?? {},
        unitOf: (metric) => (config.metrics[metric]?.kind === "ratio" || config.metrics[metric]?.kind === "heelLift" ? "tỉ lệ" : "°"),
      });
      if (faultCues.length === 0 && completedRep && !completedRep.reachedGoal) {
        faultCues.push({ id: "depth", severity: "minor", cue: "Xuống sâu thêm chút để tính là rep chuẩn.", joints: [] });
      }
      const cue = faultCues[0]?.cue ?? null;

      return {
        visible: true,
        hint: null,
        phase,
        validReps,
        totalAttempts,
        activeFaults: active.map((f) => f.id),
        highlightJoints: [...highlight],
        cue,
        faultCues,
        completedRep,
      };
    },
  };
}

export type RepCounter = ReturnType<typeof createRepCounter>;

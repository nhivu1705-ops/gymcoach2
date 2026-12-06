// Phân tích một đoạn video đã quay: đưa chuỗi khung hình có thời gian qua bộ đếm rep của bài,
// rồi ghi lại từng rep và các lúc xảy ra lỗi. Hàm thuần: không đọc video, không đọc đồng hồ.
// Chỗ đọc video và chạy MediaPipe nằm ở tầng giao diện, không ở đây.
import type { ExerciseConfig } from "./exercises/types";
import { createRepCounter, type RepSummary } from "./repCounter";
import type { Landmarks } from "./landmarks";

export interface VideoFrame {
  /** Thời điểm trong video, mili giây. */
  tMs: number;
  /** Khớp đo được ở khung này; null nếu khung không đủ khớp để đo. */
  landmarks: Landmarks | null;
}

export interface FaultMoment {
  /** Mã lỗi, khớp với id của FaultRule. */
  id: string;
  /** Thời điểm lỗi xuất hiện lần đầu trong rep, mili giây. */
  tMs: number;
  /** Số thứ tự rep (bắt đầu từ 1) có lỗi này. */
  rep: number;
}

export interface VideoReport {
  reps: RepSummary[];
  validReps: number;
  totalAttempts: number;
  /** Các lần lỗi xuất hiện, theo thứ tự thời gian. */
  moments: FaultMoment[];
  /** Số khung hình không đo được, để báo người dùng nếu video quá khó nhìn. */
  unmeasuredFrames: number;
  totalFrames: number;
}

/**
 * Chạy bộ đếm qua toàn bộ khung hình. Khung không đủ khớp được tính là không đo được và làm
 * đứt rep đang dở (như khi đang tập trực tiếp), nên không tạo ra rep giả.
 */
export function analyzeVideoFrames(config: ExerciseConfig, frames: readonly VideoFrame[]): VideoReport {
  const counter = createRepCounter(config);
  const reps: RepSummary[] = [];
  const moments: FaultMoment[] = [];
  // Lỗi đã ghi cho rep hiện tại, để mỗi lỗi chỉ ghi một lần mỗi rep
  let seenThisRep = new Set<string>();
  let unmeasured = 0;

  for (const frame of frames) {
    if (!frame.landmarks) {
      unmeasured += 1;
      counter.update(hiddenFrame(), frame.tMs);
      seenThisRep = new Set();
      continue;
    }
    const r = counter.update(frame.landmarks, frame.tMs);
    for (const cue of r.faultCues) {
      if (seenThisRep.has(cue.id)) continue;
      seenThisRep.add(cue.id);
      moments.push({ id: cue.id, tMs: frame.tMs, rep: reps.length + 1 });
    }
    if (r.completedRep) {
      reps.push(r.completedRep);
      seenThisRep = new Set();
    }
  }

  const last = reps.length;
  const validReps = reps.filter((rep) => rep.valid).length;
  return { reps, validReps, totalAttempts: last, moments, unmeasuredFrames: unmeasured, totalFrames: frames.length };
}

// Khung không đo được: một danh sách khớp rỗng để bộ đếm coi như mất khớp và huỷ rep đang dở
function hiddenFrame(): Landmarks {
  return Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }));
}

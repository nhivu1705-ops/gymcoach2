// Gom mọi lỗi đang xảy ra thành danh sách câu nhắc để đọc hết, không chỉ một câu.
// Lỗi nặng đứng trước để khi đọc nối tiếp, người tập nghe lỗi quan trọng nhất trước.
import type { FaultRule } from "./exercises/types";
import type { Joint } from "./landmarks";

/** Số đo xấu nhất của lỗi trong rep, để lời nhắc nói được "bao nhiêu" chứ không chỉ "sai". */
export interface Measured {
  value: number;
  limit: number;
  when: FaultRule["when"];
  unit: "°" | "tỉ lệ";
}

export interface FaultCue {
  id: string;
  severity: FaultRule["severity"];
  cue: string;
  joints: Joint[];
  measured?: Measured;
}

export interface MeasureContext {
  /** Giá trị xấu nhất theo id lỗi (lớn nhất nếu when là above, nhỏ nhất nếu below). */
  worst: Record<string, number>;
  unitOf: (metric: string) => Measured["unit"];
}

export function faultCuesOf(active: readonly FaultRule[], measure?: MeasureContext): FaultCue[] {
  // Array.sort giữ nguyên thứ tự các lỗi cùng mức nghiêm trọng
  const rank = (f: FaultRule) => (f.severity === "major" ? 0 : 1);
  return [...active]
    .sort((a, b) => rank(a) - rank(b))
    .map((f) => {
      const cue: FaultCue = { id: f.id, severity: f.severity, cue: f.cue, joints: [...f.highlight] };
      const value = measure?.worst[f.id];
      if (measure && value !== undefined) {
        cue.measured = { value: Math.round(value * 10) / 10, limit: f.threshold, when: f.when, unit: measure.unitOf(f.metric) };
      }
      return cue;
    });
}

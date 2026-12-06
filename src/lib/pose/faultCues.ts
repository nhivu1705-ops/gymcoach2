// Gom mọi lỗi đang xảy ra thành danh sách câu nhắc để đọc hết, không chỉ một câu.
// Lỗi nặng đứng trước để khi đọc nối tiếp, người tập nghe lỗi quan trọng nhất trước.
import type { FaultRule } from "./exercises/types";
import type { Joint } from "./landmarks";

export interface FaultCue {
  id: string;
  severity: FaultRule["severity"];
  cue: string;
  joints: Joint[];
}

export function faultCuesOf(active: readonly FaultRule[]): FaultCue[] {
  // Array.sort giữ nguyên thứ tự các lỗi cùng mức nghiêm trọng
  const rank = (f: FaultRule) => (f.severity === "major" ? 0 : 1);
  return [...active]
    .sort((a, b) => rank(a) - rank(b))
    .map((f) => ({ id: f.id, severity: f.severity, cue: f.cue, joints: [...f.highlight] }));
}

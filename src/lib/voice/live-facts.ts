// Kiểm tra dữ liệu gửi lên /api/coach-live trước khi đưa vào lời nhắc AI. Không tin kiểu dữ liệu từ trình duyệt.
import type { Measured } from "@/lib/pose/faultCues";
import type { LiveCueFacts } from "./live-cue";
import { LINE_MEMORY_SIZE } from "./line-memory";

const UNITS: ReadonlyArray<Measured["unit"]> = ["°", "tỉ lệ"];
const RECENT_LINE_MAX = 160;

function parseMeasured(v: unknown): Measured | null | false {
  if (v === null || v === undefined) return null;
  if (typeof v !== "object") return false;
  const m = v as Record<string, unknown>;
  const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= 100000 ? x : null);
  const value = num(m.value);
  const limit = num(m.limit);
  const when = m.when === "above" || m.when === "below" ? m.when : null;
  const unit = UNITS.includes(m.unit as Measured["unit"]) ? (m.unit as Measured["unit"]) : null;
  if (value === null || limit === null || when === null || unit === null) return false;
  return { value, limit, when, unit };
}

/** Trả null nếu payload sai định dạng hoặc quá dài. Mảng `recent` là tuỳ chọn để client cũ vẫn chạy. */
export function parseLiveFacts(v: unknown): LiveCueFacts | null {
  if (typeof v !== "object" || v === null) return null;
  const o = v as Record<string, unknown>;
  const str = (x: unknown, max: number) => (typeof x === "string" && x.length > 0 && x.length <= max ? x : null);
  const exercise = str(o.exercise, 80);
  const fault = str(o.fault, 120);
  const cue = str(o.cue, 200);
  const repNumber = typeof o.repNumber === "number" && Number.isInteger(o.repNumber) && o.repNumber >= 0 && o.repNumber <= 10000 ? o.repNumber : null;
  const joints = Array.isArray(o.joints) && o.joints.length <= 6 && o.joints.every((j) => typeof j === "string" && j.length <= 40) ? (o.joints as string[]) : null;
  const measured = parseMeasured(o.measured);
  if (measured === false) return null;

  let recent: string[] = [];
  if (o.recent !== undefined) {
    if (!Array.isArray(o.recent) || o.recent.length > LINE_MEMORY_SIZE) return null;
    const lines = o.recent.map((x) => str(x, RECENT_LINE_MAX));
    if (lines.some((x) => x === null)) return null;
    recent = lines as string[];
  }

  if (!exercise || !fault || !cue || repNumber === null || joints === null) return null;
  return { exercise, fault, cue, joints, measured, repNumber, recent };
}

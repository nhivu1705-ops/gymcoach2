// Tạo khung xương minh họa (nhìn ngang) từ góc các đoạn xương. Hàm thuần.
// Mỗi đoạn có góc tính từ phương thẳng đứng hướng lên (0°), quay theo chiều kim đồng hồ.
// Ví dụ: 180° là thẳng xuống, 90° là nằm ngang hướng phải.

export interface FigureParams {
  /** Thân từ hông lên cổ (độ). */
  torso: number;
  /** Đùi từ hông xuống gối (độ). */
  thigh: number;
  /** Cẳng chân từ gối xuống cổ chân (độ). */
  shank: number;
  /** Cánh tay trên từ vai xuống khuỷu (độ). */
  upperArm: number;
  /** Cẳng tay từ khuỷu xuống tay (độ). */
  forearm: number;
}

export type Joint = "head" | "neck" | "elbow" | "hand" | "hip" | "knee" | "foot";
export type Point = { x: number; y: number };
export type Figure = Record<Joint, Point>;

const LEN = { torso: 58, head: 16, thigh: 42, shank: 42, upperArm: 28, forearm: 26 };
export const CANVAS = { width: 200, height: 200, ground: 186 };

const dir = (len: number, deg: number): Point => {
  const r = (deg * Math.PI) / 180;
  return { x: len * Math.sin(r), y: -len * Math.cos(r) };
};
const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });

/** Dựng khung xương, đặt chân (hoặc điểm thấp nhất) chạm mặt đất và căn giữa theo chiều ngang. */
export function buildFigure(p: FigureParams): Figure {
  const hip: Point = { x: 0, y: 0 };
  const neck = add(hip, dir(LEN.torso, p.torso));
  const head = add(neck, dir(LEN.head, p.torso));
  const knee = add(hip, dir(LEN.thigh, p.thigh));
  const foot = add(knee, dir(LEN.shank, p.shank));
  const elbow = add(neck, dir(LEN.upperArm, p.upperArm));
  const hand = add(elbow, dir(LEN.forearm, p.forearm));
  const raw: Figure = { head, neck, elbow, hand, hip, knee, foot };

  const pts = Object.values(raw);
  const maxY = Math.max(...pts.map((q) => q.y));
  const minX = Math.min(...pts.map((q) => q.x));
  const maxX = Math.max(...pts.map((q) => q.x));
  const dx = CANVAS.width / 2 - (minX + maxX) / 2;
  const dy = CANVAS.ground - maxY;
  const out = {} as Figure;
  for (const k of Object.keys(raw) as Joint[]) {
    out[k] = { x: Math.round((raw[k].x + dx) * 10) / 10, y: Math.round((raw[k].y + dy) * 10) / 10 };
  }
  return out;
}

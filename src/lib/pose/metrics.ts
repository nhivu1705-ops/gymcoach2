// Đo các chỉ số từ landmarks theo định nghĩa khai báo trong cấu hình bài tập.
// Mỗi chỉ số trả về một số cho một frame, hoặc null nếu thiếu khớp cần thiết.
import { angleDeg, distance, leanFromVerticalDeg, lineDeviationDeg, mean } from "./math";
import { FOOT_INDEX, getJoint, type Joint, type Landmarks, MIN_VISIBILITY, SIDES } from "./landmarks";

export type Aggregate = "mean" | "min" | "max";

export type MetricDef =
  /** Góc tại joints[1], trung bình (hoặc min/max) qua các bên nhìn thấy. */
  | { kind: "angle"; joints: [Joint, Joint, Joint]; agg: Aggregate; invert?: boolean }
  /** Độ lệch khỏi đường thẳng của joints[0]-joints[1]-joints[2]. */
  | { kind: "line"; joints: [Joint, Joint, Joint]; agg: Aggregate }
  /** Độ nghiêng của đoạn hông→vai so với phương thẳng đứng. */
  | { kind: "lean"; top: Joint; bottom: Joint; agg: Aggregate }
  /** Tỉ lệ khoảng cách giữa hai bên của `num` chia cho của `den` (đo chụm gối). */
  | { kind: "ratio"; num: Joint; den: Joint; agg: Aggregate }
  /**
   * Gót nhấc khỏi sàn: mũi chân thấp hơn gót (y lớn hơn) bao nhiêu, chia cho chiều dài chân
   * (hông→cổ chân). Dương = gót đã nhấc. Khớp khuất thì không đo.
   */
  | { kind: "heelLift"; agg: Aggregate }
  /**
   * Độ lệch có dấu của joints[1] khỏi đường nối joints[0]–joints[2], tính bằng độ.
   * Dương: khớp giữa nhô lên trên đường nối (hông hếch lên khi chống đẩy).
   * Âm: khớp giữa võng xuống (hông võng). Hai đầu được sắp theo hoành độ nên dấu không
   * phụ thuộc người đang hướng sang trái hay phải.
   */
  | { kind: "bend"; joints: [Joint, Joint, Joint]; agg: Aggregate };

function aggregate(values: number[], agg: Aggregate): number | null {
  if (values.length === 0) return null;
  if (agg === "min") return Math.min(...values);
  if (agg === "max") return Math.max(...values);
  return mean(values);
}

export function measure(def: MetricDef, lm: Landmarks): number | null {
  switch (def.kind) {
    case "angle":
    case "line": {
      const values: number[] = [];
      for (const side of SIDES) {
        const [a, b, c] = def.joints.map((j) => getJoint(lm, j, side));
        if (!a || !b || !c) continue;
        const raw = def.kind === "angle" ? angleDeg(a, b, c) : lineDeviationDeg(a, b, c);
        // invert: đổi 180° − góc, để tay giơ cao cho giá trị nhỏ
        const v = raw !== null && def.kind === "angle" && def.invert ? 180 - raw : raw;
        if (v !== null) values.push(v);
      }
      return aggregate(values, def.agg);
    }
    case "lean": {
      const values: number[] = [];
      for (const side of SIDES) {
        const top = getJoint(lm, def.top, side);
        const bottom = getJoint(lm, def.bottom, side);
        if (!top || !bottom) continue;
        const v = leanFromVerticalDeg(top, bottom);
        if (v !== null) values.push(v);
      }
      return aggregate(values, def.agg);
    }
    case "bend": {
      const values: number[] = [];
      for (const side of SIDES) {
        const [a, b, c] = def.joints.map((j) => getJoint(lm, j, side));
        if (!a || !b || !c) continue;
        const dev = lineDeviationDeg(a, b, c);
        if (dev === null) continue;
        const [p, q] = a.x <= c.x ? [a, c] : [c, a];
        const dx = q.x - p.x;
        if (Math.abs(dx) < 1e-6) continue; // đường nối thẳng đứng, không xác định được trên/dưới
        const yLine = p.y + ((q.y - p.y) * (b.x - p.x)) / dx;
        values.push(b.y < yLine ? dev : -dev);
      }
      return aggregate(values, def.agg);
    }
    case "heelLift": {
      const values: number[] = [];
      for (const side of SIDES) {
        const hip = getJoint(lm, "hip", side);
        const ankle = getJoint(lm, "ankle", side);
        const heel = lm[FOOT_INDEX.heel[side]];
        const toe = lm[FOOT_INDEX.toe[side]];
        if (!hip || !ankle || !heel || !toe) continue;
        if ((heel.visibility ?? 1) < MIN_VISIBILITY || (toe.visibility ?? 1) < MIN_VISIBILITY) continue;
        const leg = distance(hip, ankle);
        if (leg === 0) continue;
        values.push((toe.y - heel.y) / leg);
      }
      return aggregate(values, def.agg);
    }
    case "ratio": {
      // Cần cả hai bên để so sánh; ảnh nhìn ngang thì không đo được
      const l = getJoint(lm, def.num, "left");
      const r = getJoint(lm, def.num, "right");
      const lAnkle = getJoint(lm, def.den, "left");
      const rAnkle = getJoint(lm, def.den, "right");
      if (!l || !r || !lAnkle || !rAnkle) return null;
      const den = distance(lAnkle, rAnkle);
      if (den === 0) return null;
      return distance(l, r) / den;
    }
  }
}

/** Đo toàn bộ chỉ số của một cấu hình cho một frame. */
export function measureAll(
  metrics: Record<string, MetricDef>,
  lm: Landmarks,
): Record<string, number | null> {
  const out: Record<string, number | null> = {};
  for (const [key, def] of Object.entries(metrics)) out[key] = measure(def, lm);
  return out;
}

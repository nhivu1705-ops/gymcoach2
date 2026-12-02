// Chuỗi hiển thị số đo góc khớp cho chế độ Debug. Hàm thuần, không đụng DOM.
import type { MetricDef } from "./metrics";
import { measureAll } from "./metrics";
import type { Landmarks } from "./landmarks";

export interface MetricReading {
  key: string;
  value: string;
}

/** Số đo của mọi chỉ số trong cấu hình, làm tròn 1 chữ số. Không đo được thì hiện "—". */
export function describeMetrics(metrics: Record<string, MetricDef>, lm: Landmarks): MetricReading[] {
  const values = measureAll(metrics, lm);
  return Object.entries(values).map(([key, v]) => ({
    key,
    value: v === null ? "—" : `${v.toFixed(1)}`,
  }));
}

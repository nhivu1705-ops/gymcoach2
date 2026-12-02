// Định dạng ngày giờ cho màn hình tiến độ. Hàm thuần.
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Điểm (x, y) của biểu đồ đường trong khung width × height, y đảo để 100% nằm trên cùng. */
export function chartPoints(values: readonly number[], width: number, height: number, pad = 8): { x: number; y: number }[] {
  const n = values.length;
  return values.map((v, i) => ({
    x: n === 1 ? width / 2 : pad + (i * (width - 2 * pad)) / (n - 1),
    y: pad + ((100 - Math.min(100, Math.max(0, v))) * (height - 2 * pad)) / 100,
  }));
}

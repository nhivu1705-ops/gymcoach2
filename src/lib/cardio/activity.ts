// Buổi chạy hoặc đạp xe từ file GPX và TCX: quãng đường, thời gian, tốc độ. Hàm thuần, không đọc DOM.

export interface TrackPoint {
  lat: number;
  lon: number;
  /** Mốc thời gian, ms. Không có thì bỏ qua khi tính thời gian. */
  timeMs?: number;
}

export interface CardioActivity {
  id: string;
  name: string;
  startedAt: string;
  durationSec: number;
  distanceM: number;
  /** m/s, 0 nếu không đủ dữ liệu. */
  avgSpeed: number;
}

const R = 6371000;
const rad = (d: number) => (d * Math.PI) / 180;

/** Khoảng cách trên mặt cầu (mét) giữa hai toạ độ. */
export function haversine(a: TrackPoint, b: TrackPoint): number {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function summarizeTrack(name: string, points: readonly TrackPoint[], id: string): CardioActivity | null {
  if (points.length < 2) return null;
  let distanceM = 0;
  for (let i = 1; i < points.length; i++) distanceM += haversine(points[i - 1], points[i]);
  const times = points.map((p) => p.timeMs).filter((t): t is number => typeof t === "number");
  const start = times.length ? Math.min(...times) : null;
  const end = times.length ? Math.max(...times) : null;
  const durationSec = start !== null && end !== null ? Math.max(0, Math.round((end - start) / 1000)) : 0;
  return {
    id,
    name: name.slice(0, 60) || "Buổi chạy",
    startedAt: start !== null ? new Date(start).toISOString() : new Date(0).toISOString(),
    durationSec,
    distanceM: Math.round(distanceM),
    avgSpeed: durationSec > 0 ? Math.round((distanceM / durationSec) * 100) / 100 : 0,
  };
}

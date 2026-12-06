// Số liệu tăng trưởng và giữ chân cho trang admin. Hàm thuần: nhận ngày YYYY-MM-DD và danh sách, trả về số.
import type { DayStat } from "./stats";

/** Số tài khoản đăng ký trong tháng của todayKey. createdKeys là ngày đăng ký (YYYY-MM-DD) của từng tài khoản. */
export function newInMonth(createdKeys: readonly string[], todayKey: string): number {
  const month = todayKey.slice(0, 7);
  return createdKeys.filter((k) => k.startsWith(month)).length;
}

/** Tổng số tài khoản tính đến cuối mỗi ngày, từ cũ đến mới, cho `days` ngày gần nhất. */
export function growthSeries(createdKeys: readonly string[], todayKey: string, days: number): { date: string; total: number }[] {
  const [y, m, d] = todayKey.split("-").map(Number);
  const out: { date: string; total: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10);
    out.push({ date, total: createdKeys.filter((k) => k <= date).length });
  }
  return out;
}

/** Phần trăm người hoạt động hôm nay cũng từng hoạt động trong các ngày trước đó. Null nếu hôm nay chưa có ai. */
export function returningPct(today: readonly string[], earlier: readonly (readonly string[])[]): number | null {
  if (today.length === 0) return null;
  const seen = new Set(earlier.flat());
  const back = today.filter((e) => seen.has(e)).length;
  return Math.round((back / today.length) * 100);
}

/** Tổng lượt chat và lượt chụp ảnh trong các ngày đã cho. */
export function sumDays(days: readonly DayStat[]): { chats: number; photos: number; errors: number } {
  return days.reduce(
    (acc, d) => ({ chats: acc.chats + d.chats, photos: acc.photos + d.photos, errors: acc.errors + d.errors }),
    { chats: 0, photos: 0, errors: 0 },
  );
}

// Gom số liệu thống kê thô (câu hỏi, số lượt theo ngày) thành dạng hiển thị. Hàm thuần.
export function topQuestions(counts: Record<string, number>, n = 20): { text: string; count: number }[] {
  return Object.entries(counts)
    .map(([text, count]) => ({ text, count: Number(count) }))
    .filter((x) => Number.isFinite(x.count) && x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, n);
}

export interface DayStat {
  date: string;
  chats: number;
  errors: number;
  photos: number;
  photoErrors: number;
  /** Tổng thời gian phản hồi của các lượt chụp ảnh trong ngày, mili giây. Chia cho photos để ra trung bình. */
  photoMs: number;
}

export interface DayCounts {
  chats?: number;
  errors?: number;
  photos?: number;
  photoErrors?: number;
  photoMs?: number;
}

/** Chuỗi `days` ngày kết thúc tại `todayKey`, ngày không có số liệu thì bằng 0. */
export function lastDays(byDate: Record<string, DayCounts>, todayKey: string, days = 14): DayStat[] {
  const [y, m, d] = todayKey.split("-").map(Number);
  const out: DayStat[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(y, m - 1, d - i));
    const key = dt.toISOString().slice(0, 10);
    const row = byDate[key] ?? {};
    out.push({
      date: key,
      chats: Number(row.chats ?? 0),
      errors: Number(row.errors ?? 0),
      photos: Number(row.photos ?? 0),
      photoErrors: Number(row.photoErrors ?? 0),
      photoMs: Number(row.photoMs ?? 0),
    });
  }
  return out;
}

/** Tỷ lệ thành công của chụp ảnh, làm tròn phần trăm. Không có lượt nào thì trả về null. */
export function photoSuccessPct(photos: number, photoErrors: number): number | null {
  if (photos <= 0) return null;
  return Math.round(((photos - photoErrors) / photos) * 100);
}

/** Thời gian phản hồi trung bình (giây, một chữ số thập phân). Không có lượt nào thì trả về null. */
export function avgSeconds(photos: number, totalMs: number): number | null {
  if (photos <= 0) return null;
  return Math.round((totalMs / photos / 100)) / 10;
}

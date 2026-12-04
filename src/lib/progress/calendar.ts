// Lưới lịch một tháng: mỗi ngày đánh dấu đã tập hay chưa. Hàm thuần, không đọc giờ hệ thống.

export interface CalendarCell {
  /** YYYY-MM-DD; ô trống đầu/cuối tháng có giá trị null. */
  key: string | null;
  day: number | null;
  trained: boolean;
  today: boolean;
}

/** Tuần bắt đầu từ thứ Hai. `year` và `month` (1–12) là tháng cần vẽ. */
export function monthGrid(year: number, month: number, trained: ReadonlySet<string>, todayKey: string): CalendarCell[][] {
  const first = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const cells: CalendarCell[] = [];
  for (let i = 0; i < lead; i++) cells.push({ key: null, day: null, trained: false, today: false });
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ key, day: d, trained: trained.has(key), today: key === todayKey });
  }
  while (cells.length % 7 !== 0) cells.push({ key: null, day: null, trained: false, today: false });
  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

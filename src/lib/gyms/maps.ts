// Tạo link tìm phòng tập trên Google Maps. Không gọi API, không cần khoá, không lưu vị trí người dùng.
// Đây là hàm thuần: chỉ nhận chuỗi khu vực và trả về URL hoặc null.

export const GYM_AREA_MAX = 150;

/** Trả về link tìm "phòng gym" quanh khu vực nhập vào, hoặc null nếu chuỗi trống hoặc quá dài. */
export function gymSearchUrl(area: string): string | null {
  const q = area.trim();
  if (q.length === 0 || q.length > GYM_AREA_MAX) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`phòng gym ${q}`)}`;
}

// Quy tắc giữ sáng màn hình. Hàm thuần để kiểm thử được mà không cần trình duyệt.

/**
 * Có nên xin (hoặc xin lại) khóa màn hình không.
 * Chỉ xin khi tab đang hiện và chưa có khóa đang hoạt động.
 */
export function shouldRequestWakeLock(visibility: "visible" | "hidden", hasActiveLock: boolean): boolean {
  return visibility === "visible" && !hasActiveLock;
}

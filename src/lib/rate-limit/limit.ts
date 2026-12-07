// Giới hạn số lượt gọi AI theo ngày. Khách chưa đăng nhập được hạn mức thấp hơn vì không có tài khoản để chặn.
// Tách riêng để test được; phần đếm trên kho dữ liệu nằm ở lib/server/rate-limit.ts.

export const ANON_CHAT_DAILY_LIMIT = 30;
export const USER_CHAT_DAILY_LIMIT = 300;

/** Khoá đếm theo phạm vi, người và ngày: mỗi ngày một bộ đếm mới. */
export function rateKey(scope: string, who: string, dayKey: string): string {
  return `gc:rl:${scope}:${dayKey}:${who}`;
}

/** Lượt đầu tiên là 1. Vượt hạn mức khi đếm lớn hơn giới hạn. */
export function isOverLimit(count: number, limit: number): boolean {
  return count > limit;
}

/**
 * Địa chỉ khách lấy từ X-Forwarded-For (Vercel đặt IP thật ở phần đầu).
 * Cắt độ dài để một header bất thường không tạo khoá quá dài trong kho.
 */
export function clientAddress(forwardedFor: string | null, realIp: string | null): string {
  const first = forwardedFor?.split(",")[0]?.trim();
  const raw = first || realIp?.trim() || "unknown";
  return raw.slice(0, 64);
}

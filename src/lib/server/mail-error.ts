// Đổi lỗi gửi thư thành lời nhắc tiếng Việt để người dùng biết cần sửa gì. Không bao giờ trả mật khẩu ra ngoài.
export function mailErrorMessage(err: unknown): string {
  const e = err as { message?: string; code?: string; responseCode?: number } | null;
  if (e?.message === "gmail-not-configured") return "Chưa có GMAIL_USER và GMAIL_APP_PASSWORD trên Vercel. Thêm rồi Redeploy.";
  if (e?.code === "EAUTH" || e?.responseCode === 535) {
    return "Gmail từ chối đăng nhập. Kiểm tra GMAIL_USER và GMAIL_APP_PASSWORD (mật khẩu ứng dụng 16 ký tự, không có khoảng trắng).";
  }
  if (e?.code === "ETIMEDOUT" || e?.code === "ECONNECTION" || e?.code === "ESOCKET" || e?.code === "ENOTFOUND") {
    return "Vercel không kết nối được tới máy chủ Gmail. Có thể mạng đang chặn SMTP.";
  }
  return "Gửi thư thất bại. Xem Runtime Logs trên Vercel để biết chi tiết.";
}

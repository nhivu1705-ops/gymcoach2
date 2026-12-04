import type { AutoRule } from "@/lib/coach-chat/auto-reply";

// Câu trả lời tự động của PT. Quy tắc an toàn đặt đầu tiên và luôn được ưu tiên.
export const CHAT_RULES: readonly AutoRule[] = [
  {
    id: "safety-symptoms",
    safety: true,
    keywords: ["chong mat", "dau nguc", "tuc nguc", "kho tho", "ngat xiu", "tim dap nhanh"],
    answer: "Dừng tập ngay. Chóng mặt, đau ngực, khó thở hay tim đập nhanh bất thường cần được bác sĩ kiểm tra. Nếu nặng hoặc kéo dài, gọi cấp cứu.",
  },
  {
    id: "water",
    keywords: ["uong bao nhieu nuoc", "nuoc uong", "bao nhieu nuoc"],
    answer: "Mục tiêu nước = cân nặng × 35 ml, làm tròn tới 100 ml. Bạn ghi lượng đã uống ở trang Thực đơn, nút +250 ml và −250 ml.",
  },
  {
    id: "rest",
    keywords: ["nghi bao lau", "thoi gian nghi", "nghi bao nhieu giay"],
    answer: "Thời gian nghỉ theo mục tiêu: Nền tảng khoảng 45 giây, Giảm mỡ 30 giây, Tăng cơ 60 giây.",
  },
  {
    id: "camera",
    keywords: ["khong thay nguoi", "camera khong nhan", "dat camera", "khong nhan dien"],
    answer: "Đặt điện thoại nhìn ngang, cách khoảng 2 mét để thấy toàn thân. Đủ sáng và tránh ngược sáng. Bài nào có nhãn camera thì hướng dẫn góc đặt cụ thể ở phần Thư viện.",
  },
  {
    id: "swap-exercise",
    keywords: ["thay bai", "doi bai", "bai nay kho qua"],
    answer: "Ở trang Tập, chọn vùng đau trong mục Vùng cần chú ý. App sẽ tự thay các bài gây áp lực lên vùng đó bằng bài nhẹ hơn.",
  },
  {
    id: "change-goal",
    keywords: ["doi muc tieu", "doi lich tap", "lam lai bang hoi"],
    answer: "Bấm Đổi mục tiêu và lịch tập ở trang Tổng quan để làm lại bảng hỏi. Mục tiêu mới sẽ áp dụng cho buổi tập tiếp theo.",
  },
];

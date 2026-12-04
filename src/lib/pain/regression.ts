// Bậc thang giảm tải khi đau khớp hoặc gân nhẹ. Chỉ là gợi ý tập luyện, không chẩn đoán. Hàm thuần.

export const RED_FLAGS = [
  "Tê, ran hoặc đau bắn xuống tay, chân.",
  "Có tiếng 'rắc' hoặc 'bụp' kèm sưng, bầm, hoặc biến dạng.",
  "Khớp bị kẹt, không chịu được trọng lượng cơ thể.",
  "Đau kèm sốt, ớn lạnh, hoặc sưng nóng đỏ.",
] as const;

export const REGRESSION_LADDER = [
  { step: 1, title: "Chỉnh tư thế", text: "Đổi độ rộng chân hoặc hướng mũi chân, giữ cổ tay thẳng, siết lưng và bụng trước khi bắt đầu." },
  { step: 2, title: "Giảm tốc độ và cường độ", text: "Giảm 20–30% độ khó, tập chậm: 3 giây xuống, 1 giây dừng, 1 giây lên. Bỏ các động tác nhún nảy." },
  { step: 3, title: "Giảm biên độ", text: "Chỉ tập trong phần không đau. Ví dụ squat chỉ xuống tới độ cao thoải mái, dùng ghế để chạm." },
  { step: 4, title: "Đổi bài", text: "Chọn bài ít gây áp lực lên vùng đó hơn, ví dụ nâng hông hoặc nâng chân ngang thay cho bài đứng nặng." },
  { step: 5, title: "Giữ tĩnh", text: "Giữ tư thế tĩnh 30–45 giây, 3–4 lần, để gân và cơ quen tải dần. Chỉ làm khi không đau tăng." },
] as const;

export const RETURN_RULE = "Khi hết đau, tăng khối lượng chậm: không quá 5–10% mỗi tuần. Nếu đau tăng trên 3/10 hoặc còn sau 24 giờ, quay lại bậc trước một tuần.";

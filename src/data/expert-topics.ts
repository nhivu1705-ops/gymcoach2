// Câu trả lời mẫu cho Góc chuyên gia. Đây là nội dung tĩnh, không gọi AI.
// Viết ngắn, tránh hứa hẹn kết quả; câu hỏi cá nhân hoá thì chuyển sang trợ lý PT.

export interface ExpertTopic {
  id: string;
  label: string;
  answer: string;
}

export const EXPERT_TOPICS: readonly ExpertTopic[] = [
  {
    id: "start",
    label: "Bắt đầu tập",
    answer:
      "Chọn vài bài dễ kiểm soát, khởi động nhẹ 3–5 phút trước khi tập, rồi làm mỗi bài 1–2 hiệp với mức sức bạn thấy thoải mái. Nếu đau nhói hoặc khớp khó chịu, dừng bài đó và chọn bài thay thế.",
  },
  {
    id: "muscle",
    label: "Tăng cơ",
    answer:
      "Ghi lại số hiệp và số lần của mỗi bài để thấy tiến độ. Khi bạn hoàn thành đủ hiệp với kỹ thuật ổn định, tăng dần một yếu tố: thêm vài lần, thêm hiệp, hoặc tăng tải. Ngủ đủ và ăn đủ đạm cũng quan trọng không kém.",
  },
  {
    id: "consistency",
    label: "Tập đều hơn",
    answer:
      "Chọn khung giờ bạn có thể giữ được cả tuần. Khi lịch bận, dùng buổi ngắn (10 phút) hoặc dời buổi sang ngày trống thay vì bỏ hẳn. Ghi lại từng buổi để thấy tuần nào hay bỏ.",
  },
  {
    id: "trainer",
    label: "Hỏi PT tại phòng gym",
    answer:
      "Khi liên hệ phòng tập, hỏi PT về chứng chỉ, kinh nghiệm hướng dẫn người mới, học phí và có buổi tập thử không. Bạn có thể dùng trang Phòng tập gần bạn để tìm địa điểm và xem đường đi.",
  },
];

export function expertTopic(id: string): ExpertTopic | null {
  return EXPERT_TOPICS.find((t) => t.id === id) ?? null;
}

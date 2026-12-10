// Câu trả lời mẫu cho Góc chuyên gia. Đây là nội dung tĩnh, không gọi AI.
// Viết ngắn, tránh hứa hẹn kết quả; câu hỏi cá nhân hoá thì chuyển sang trợ lý PT.

export interface ExpertTopic {
  id: string;
  label: string;
  answer: string;
  /** Bản tiếng Anh cho giao diện EN. */
  labelEn: string;
  answerEn: string;
}

export const EXPERT_TOPICS: readonly ExpertTopic[] = [
  {
    id: "start",
    label: "Bắt đầu tập",
    answer:
      "Chọn vài bài dễ kiểm soát, khởi động nhẹ 3–5 phút trước khi tập, rồi làm mỗi bài 1–2 hiệp với mức sức bạn thấy thoải mái. Nếu đau nhói hoặc khớp khó chịu, dừng bài đó và chọn bài thay thế.",
    labelEn: "Getting started",
    answerEn:
      "Pick a few exercises you can control, warm up lightly for 3–5 minutes, then do 1–2 sets of each at an effort that feels comfortable. If you feel sharp pain or joint discomfort, stop that exercise and switch to an alternative.",
  },
  {
    id: "muscle",
    label: "Tăng cơ",
    answer:
      "Ghi lại số hiệp và số lần của mỗi bài để thấy tiến độ. Khi bạn hoàn thành đủ hiệp với kỹ thuật ổn định, tăng dần một yếu tố: thêm vài lần, thêm hiệp, hoặc tăng tải. Ngủ đủ và ăn đủ đạm cũng quan trọng không kém.",
    labelEn: "Building muscle",
    answerEn:
      "Log the sets and reps of each exercise so you can see progress. Once you complete all your sets with steady form, add one thing at a time: a few more reps, an extra set, or more load. Sleep and enough protein matter just as much.",
  },
  {
    id: "consistency",
    label: "Tập đều hơn",
    answer:
      "Chọn khung giờ bạn có thể giữ được cả tuần. Khi lịch bận, dùng buổi ngắn (10 phút) hoặc dời buổi sang ngày trống thay vì bỏ hẳn. Ghi lại từng buổi để thấy tuần nào hay bỏ.",
    labelEn: "Training more consistently",
    answerEn:
      "Choose a time slot you can keep all week. When your schedule gets busy, do a short 10-minute session or move the workout to a free day instead of skipping it altogether. Log each session to see which weeks tend to slip.",
  },
  {
    id: "trainer",
    label: "Hỏi PT tại phòng gym",
    answer:
      "Khi liên hệ phòng tập, hỏi PT về chứng chỉ, kinh nghiệm hướng dẫn người mới, học phí và có buổi tập thử không. Bạn có thể dùng trang Phòng tập gần bạn để tìm địa điểm và xem đường đi.",
    labelEn: "Asking a trainer at a gym",
    answerEn:
      "When you contact a gym, ask the trainer about their certifications, experience coaching beginners, fees, and whether a trial session is available. You can use the Nearby gyms page to find locations and directions.",
  },
];

/** Nhãn và câu trả lời theo ngôn ngữ đang chọn. */
export function expertText(topic: ExpertTopic, locale: "vi" | "en"): { label: string; answer: string } {
  return locale === "en" ? { label: topic.labelEn, answer: topic.answerEn } : { label: topic.label, answer: topic.answer };
}

export function expertTopic(id: string): ExpertTopic | null {
  return EXPERT_TOPICS.find((t) => t.id === id) ?? null;
}

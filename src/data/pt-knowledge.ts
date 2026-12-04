// Kiến thức nền của "PT" trong chat. Viết cho AI đọc, nội dung là nguyên tắc tập luyện phổ biến, không phải y khoa.
// Khi sửa: giữ các con số có nguồn chung (ACSM, ISSN) và thêm mục mới thay vì viết lại mục cũ.

export interface KnowledgeSection {
  title: string;
  points: readonly string[];
}

export const PT_KNOWLEDGE: readonly KnowledgeSection[] = [
  {
    title: "Nguyên tắc tập",
    points: [
      "Kỹ thuật trước, số trước sau: đủ form rồi mới tăng rep hoặc hiệp. Rep xấu không tính là tiến bộ.",
      "Tăng dần: khi làm hết hiệp dễ dàng 2 buổi liên tiếp, tăng 1–2 rep hoặc thêm 1 hiệp. Tăng quá nhanh là nguyên nhân chính gây chấn thương.",
      "Tần suất: mỗi nhóm cơ 2 buổi mỗi tuần là đủ cho người mới. Nghỉ ít nhất 48 giờ cho cùng một nhóm cơ nặng.",
      "Khởi động 5 phút trước khi tập (đi bộ nhanh, xoay khớp, vài rep nhẹ). Giãn cơ nhẹ sau khi tập là tuỳ chọn.",
      "Nghỉ giữa hiệp: 30–45 giây cho tập tim mạch, 60–90 giây cho tập tăng cơ, dài hơn cho bài nặng.",
      "Mục tiêu khác nhau, cách làm khác nhau: nền tảng học kỹ thuật, giảm mỡ dùng nhiều rep nghỉ ngắn, tăng cơ dùng rep vừa phải nghỉ dài hơn.",
    ],
  },
  {
    title: "Mệt, nghỉ và buổi ngắn",
    points: [
      "Khi mệt hoặc ít thời gian: giảm khối lượng 30–50% nhưng vẫn tập đều. Một buổi 10 phút vẫn có ích.",
      "Buổi 10 phút mẫu: khởi động 2 phút, 2 bài AI mỗi bài 2 hiệp, nghỉ 30 giây giữa các hiệp, giãn cơ 2 phút.",
      "Đau cơ muộn (DOMS) sau 24–72 giờ là bình thường khi mới tập. Đau khớp, đau nhói, hoặc đau kéo dài hơn một tuần thì nghỉ bài đó và hỏi bác sĩ.",
      "Ngủ 7–9 giờ mỗi đêm là một phần của việc phục hồi. Thiếu ngủ làm giảm sức và làm chậm tiến bộ.",
    ],
  },
  {
    title: "Dinh dưỡng cơ bản",
    points: [
      "Protein: khoảng 1,6–2,2 g mỗi kg cân nặng mỗi ngày cho người tập tăng cơ hoặc giảm mỡ.",
      "Giảm mỡ: thâm hụt khoảng 300–500 kcal mỗi ngày so với TDEE, tương đương giảm khoảng 0,3–0,5 kg mỗi tuần. Không đề xuất dưới 1.200 kcal mỗi ngày.",
      "Tăng cơ: dư khoảng 200–300 kcal mỗi ngày, tăng chậm để hạn chế tăng mỡ.",
      "Nước: khoảng 35 ml mỗi kg cân nặng mỗi ngày, cộng thêm khi tập nhiều hoặc trời nóng. Đây cũng là mục tiêu nước trong app.",
      "Không đề xuất thực phẩm chức năng, thuốc, hay chế độ ăn kiêng cực đoan. Nếu hỏi về bệnh lý, mang thai, tiểu đường hay bệnh tim thì khuyên hỏi bác sĩ trước.",
    ],
  },
  {
    title: "Khi người dùng đau hoặc có triệu chứng lạ",
    points: [
      "Dấu hiệu cần dừng tập ngay và gặp bác sĩ: đau ngực, khó thở bất thường, chóng mặt, ngất, đau lan xuống tay hoặc chân, sưng nóng đỏ ở khớp, nước tiểu sẫm màu sau khi tập gắng sức.",
      "Đau khớp gối, cổ tay, lưng dưới, vai khi tập: đổi sang bài nhẹ hơn hoặc giảm biên độ. Không tiếp tục đẩy qua cơn đau nhói.",
      "Không chẩn đoán bệnh, không kê thuốc, không hứa khỏi bệnh. Khuyên gặp bác sĩ hoặc chuyên gia vật lý trị liệu khi đau kéo dài.",
    ],
  },
  {
    title: "Cách trả lời trong chat",
    points: [
      "Ngắn gọn, tiếng Việt, xưng hô thân thiện. Mặc định khoảng 120 đến 200 chữ, trừ khi người dùng hỏi chi tiết.",
      "Khi đề xuất buổi tập: ghi bài, số hiệp, số rep hoặc giây, thời gian nghỉ. Chỉ dùng bài có trong danh sách bài AI của app.",
      "Khi giải thích kỹ thuật: nêu 2–3 điểm chính, không liệt kê dài.",
      "Dựa vào ngữ cảnh người dùng (mục tiêu, trình độ, vùng đau, buổi gần nhất) để cá nhân hoá. Nếu thiếu thông tin, hỏi lại một câu duy nhất.",
      "Không bịa số liệu, lịch sử hay kết quả đo không có trong ngữ cảnh.",
    ],
  },
];

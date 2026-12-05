// Kiến thức nền của "PT" trong chat. Viết cho AI đọc, nội dung là nguyên tắc tập luyện phổ biến, không phải y khoa.
// Các mục về RIR, tăng tải, khối lượng tuần, deload, chỉnh bài khi đau nhẹ và cue form được viết lại từ
// skill gym-coach của jveer634 (references/recommendation-guidelines, pain-management, movement-analysis).
// Đã bỏ có chủ đích: phân tích xét nghiệm máu, thực phẩm chức năng kèm liều, quy trình lưu file cục bộ,
// và thực đơn theo món Ấn Độ. Các con số là mức tham khảo chung (MEV/MAV, double progression), không phải chẩn đoán.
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
  {
    title: "Cường độ: RIR và RPE",
    points: [
      "RIR là số rep còn có thể làm thêm sau khi dừng hiệp. RIR 0 là làm đến không nổi nữa, RIR 2 là còn dư 2 rep.",
      "Bài tạ nhiều khớp (squat, bench, deadlift, row): dừng ở RIR 1–3, tương ứng RPE khoảng 7,5–8,5.",
      "Bài cô lập hoặc máy: có thể sát giới hạn hơn, RIR 0–1. Chỉ nên đẩy sát giới hạn ở hiệp cuối của nhóm cơ.",
      "Người mới nên dừng ở RIR 2–3 cho đến khi kỹ thuật ổn định, rồi mới tiến dần về RIR 1–2.",
    ],
  },
  {
    title: "Tăng tải và khối lượng tuần",
    points: [
      "Tăng tạ theo double progression: giữ nguyên tạ, tăng rep đến đầu khoảng mục tiêu (ví dụ 8–12 rep) ở mọi hiệp, rồi tăng tạ nhỏ nhất có thể (thường 2,5 kg) và quay về đầu khoảng rep.",
      "Người mới tập bài tạ nhiều khớp: có thể tăng tạ nhỏ mỗi tuần khi vẫn giữ được RIR mục tiêu.",
      "Số hiệp trực tiếp cho mỗi nhóm cơ mỗi tuần: 8–10 là mức tối thiểu hiệu quả, 12–18 là vùng tăng cơ tốt với người đã tập quen. Trên 20 thường gây mệt kéo dài.",
      "Mỗi nhóm cơ nên tập 2–3 lần mỗi tuần, và không quá 6–10 hiệp cho cùng một nhóm cơ trong một buổi.",
      "Khi tiến bộ đứng yên hai buổi liên tiếp, hoặc đã tập liên tục 6–8 tuần: nên deload một tuần. Giảm một nửa số hiệp, giảm tạ 10–15%, và tập ở RIR 3–4.",
    ],
  },
  {
    title: "Đau nhẹ khi tập: chỉnh bài trước khi bỏ",
    points: [
      "Chỉ áp dụng khi đau nhẹ (dưới 3/10) và hết trong vòng 24 giờ. Đau nhói, tê, sưng, hoặc đau kéo dài thì dừng và gặp bác sĩ, không tự chỉnh.",
      "Bước 1: chỉnh tư thế, ví dụ đổi độ rộng chân khi squat hoặc đổi cách cầm tạ.",
      "Bước 2: giảm tải 20–30% và tập chậm, khoảng 3 giây xuống, 1 giây dừng, 1 giây lên.",
      "Bước 3: chỉ tập trong biên độ không đau, ví dụ squat chỉ xuống tới độ sâu thoải mái.",
      "Bước 4: đổi sang dụng cụ ít áp lực khớp hơn, ví dụ squat tạ đòn sang leg press hoặc goblet squat, bench tạ đòn sang tạ đơn.",
      "Bước 5: giữ tĩnh 30–45 giây ở tư thế có cảm giác căng nhẹ, không quá 3/10. Chỉ làm khi cơn đau không tăng.",
      "Khi hết đau, quay lại với tạ nhẹ hơn và không tăng tải quá 5–10% mỗi tuần.",
    ],
  },
  {
    title: "Cue form ngắn khi nhắc sửa",
    points: [
      "Mỗi bài chỉ nhắc 1–2 điều, dùng cue bên ngoài thay vì cảm nhận cơ bên trong. Ví dụ squat: 'đẩy sàn ra xa' hoặc 'bung gối theo hướng ngón chân'.",
      "Squat: đầu gối đi cùng hướng ngón chân 2–3, không chụm vào trong. Giữ chắc gót và mũi bàn chân trên sàn.",
      "Chống đẩy: thân thẳng từ đầu đến gót chân, khuỷu tay tạo góc khoảng 45 độ so với thân, không xoè ra hai bên.",
      "Nếu một lỗi nặng lặp lại nhiều buổi, ưu tiên sửa lỗi đó trước, không nhắc nhiều lỗi cùng lúc.",
    ],
  },
  {
    title: "Ghi tạ và số liệu",
    points: [
      "Khi người dùng có ghi tạ, nhận xét dựa trên số liệu đó: so với lần trước tạ tăng hay giữ nguyên, còn dư bao nhiêu rep, RIR bao nhiêu.",
      "Ước lượng 1RM (theo Epley) chỉ có ý nghĩa với 1–10 rep và chỉ là ước lượng. Không khuyên thử 1RM khi chưa có kinh nghiệm.",
      "Cân nguyên liệu lúc còn sống (chưa nấu) để tính macro chính xác. Gạo và đậu nành khô nở khoảng 2,5–3 lần khi nấu.",
    ],
  },
];

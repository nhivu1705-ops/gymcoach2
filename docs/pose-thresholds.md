# Ngưỡng lỗi form theo bài tập

Bảng này lấy trực tiếp từ `src/lib/pose/exercises/*.ts`. Khi đổi ngưỡng trong config, cập nhật lại bảng.

Hiện tất cả ngưỡng đều là **kinh nghiệm, chưa kiểm chứng bằng video tập thật**. Ngưỡng chỉ có hiệu lực sau khi thử trên video thật của người tập ở nhiều góc quay.

Ý nghĩa cột:
- **Mức**: nặng làm mất rep chuẩn; nhẹ chỉ nhắc, không làm mất rep.
- **Khi nào**: "vượt" nghĩa là lỗi khi chỉ số lớn hơn ngưỡng; "dưới" nghĩa là lỗi khi chỉ số nhỏ hơn ngưỡng. Được xét trên giá trị tệ nhất trong rep, với điều kiện vi phạm liên tiếp đủ 4 khung hình.

| Bài | Mã lỗi | Mức | Chỉ số | Khi nào | Ngưỡng | Câu nhắc | Nguồn ngưỡng |
|---|---|---|---|---|---|---|---|
| bicep-curl | swing | nặng | swing | vượt | 35 | Giữ khuỷu sát thân, đừng vung tay | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| bicep-curl | lean | nhẹ | lean | vượt | 12 | Đứng thẳng, không ngả lưng | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| chair-squat | torso | nặng | torso | vượt | 50 | Giữ ngực mở, lưng thẳng khi ngồi xuống | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| chair-squat | kneeCave | nhẹ | kneeGap | dưới | 0.75 | Đẩy đầu gối ra theo hướng mũi chân | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| high-knees | lean | nhẹ | lean | vượt | 15 | Giữ thân thẳng, nâng gối cao hơn | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| lateral-raise | tooHigh | nặng | primary | dưới | 65 | Dừng ngang vai, không vung cao | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| lunge | torso | nặng | torso | vượt | 35 | Giữ thân thẳng, nhìn về phía trước | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| lying-leg-raise | kneeBend | nặng | knee | dưới | 150 | Giữ chân thẳng khi nâng | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| overhead-press | arch | nặng | lean | vượt | 15 | Siết bụng, đừng ưỡn lưng khi đẩy | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| plank | sag | nặng | primary | vượt | 15 | Siết bụng và mông, giữ thân thẳng | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| pushup | sag | nặng | sag | dưới | -20 | Giữ thân thẳng, siết bụng và mông | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| pushup | pike | nặng | pike | vượt | 20 | Hạ hông xuống, giữ thân thẳng | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| romanian-deadlift | kneeBend | nặng | knee | dưới | 150 | Giữ gối hơi cong cố định, đẩy hông ra sau | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| side-leg-raise | lean | nặng | lean | vượt | 10 | Giữ thân thẳng, chỉ đá chân | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| squat | torso | nặng | torso | vượt | 50 | Giữ lưng thẳng, ngực mở | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| squat | kneeCave | nhẹ | kneeGap | dưới | 0.75 | Đẩy đầu gối ra theo hướng mũi chân | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| squat | heel | nhẹ | heel | vượt | 0.15 | Gót chân giữ chặt sàn | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| step-up | torso | nặng | torso | vượt | 45 | Giữ ngực mở, đứng thẳng lên bục | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| sumo-squat | torso | nặng | torso | vượt | 45 | Giữ ngực mở, lưng thẳng | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |
| wall-sit | high | nặng | primary | vượt | 115 | Hạ hông thấp hơn | 〔kinh nghiệm〕, chưa kiểm chứng bằng video |

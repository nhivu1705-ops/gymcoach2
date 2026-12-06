# Nguồn của các quy tắc trong app

Mục đích: mỗi con số hoặc quy tắc trong app có nguồn rõ ràng, hoặc được ghi là quy tắc của app. Không có nguồn chắc thì ghi "kinh nghiệm" và không tự nhận là khoa học.

Bảng ngưỡng form theo bài nằm riêng ở [pose-thresholds.md](pose-thresholds.md).

## Dinh dưỡng và calo

| Quy tắc | Nằm ở | Nguồn |
|---|---|---|
| BMR: công thức Mifflin-St Jeor (10·cân nặng + 6,25·chiều cao − 5·tuổi, cộng 5 cho nam hoặc trừ 161 cho nữ) | `src/lib/nutrition/tdee.ts` | Mifflin và cộng sự, 1990 |
| Hệ số vận động theo số buổi mỗi tuần | `ACTIVITY_FACTOR` trong `tdee.ts` | Quy ước phổ biến của app, là kinh nghiệm. Chưa trích được tài liệu cụ thể |
| Hệ số calo theo mục tiêu (giảm mỡ 0,8, tăng cơ 1,1) | `GOAL_RULES` trong `tdee.ts` | Quy ước của app, là kinh nghiệm |
| Sàn calo không dưới BMR và mỗi lần đổi tối đa 300 kcal | `kcalFloor`, `safeKcalChange` trong `tdee.ts` | Quy tắc an toàn của app |

## Vận động

| Quy tắc | Nằm ở | Nguồn |
|---|---|---|
| MET đi bộ 3,5, đạp xe 6,8, chạy bộ 7,0 để đổi kcal thành phút | `src/lib/cardio/cardio-by-kcal.ts` | Compendium of Physical Activities (Ainsworth và cộng sự, 2011), giá trị gần đúng |
| Nghỉ hẳn khi ốm, 7 ngày đầu hồi phục ở 70%, tuần nghỉ ở 60% | `src/lib/session/temporary.ts` | Quy tắc của app, là kinh nghiệm |
| Ngưỡng form theo bài | `src/lib/pose/exercises/` | Kinh nghiệm, chưa kiểm chứng bằng video. Xem [pose-thresholds.md](pose-thresholds.md) |

## Cơ thể

| Quy tắc | Nằm ở | Nguồn |
|---|---|---|
| Phân loại BMI: dưới 18,5, 18,5–25, 25–30, từ 30 | `src/lib/body/bmi.ts` | Tổ chức Y tế Thế giới (WHO) |
| BMI chỉ dùng để gợi ý mức va đập và mức tập ban đầu | `src/lib/body/bmi.ts` | Lưu ý của app: BMI không đo được cơ hay mỡ |

## Tham khảo kỹ thuật

- Cách làm nhận diện form và ngưỡng xác nhận 4 khung hình, nhắc mỗi lỗi một lần mỗi rep, luật gót chân nhấc lên, tách lỗi chống đẩy: tham khảo từ dự án IronM (Apache-2.0), đã viết lại bằng TypeScript. Không chép nguyên văn.
- Thư viện nhận diện tư thế: `@mediapipe/tasks-vision` và model `pose_landmarker_lite` của Google (Apache-2.0).

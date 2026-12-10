# Đo độ chính xác luật form trên EC3D

Script: `scripts/eval/ec3d_rules.py`. Chạy:

```bash
pip install numpy scikit-learn
curl -L -o data_3D.pickle https://raw.githubusercontent.com/Jacoo-Zhao/3D-Pose-Based-Feedback-For-Physical-Exercises/master/data/EC3D/data_3D.pickle
python3 -I scripts/eval/ec3d_rules.py data_3D.pickle
```

Dữ liệu EC3D (Zhao et al., ACCV 2022) là khớp 3D BODY_25 do phòng lab ghi lại, 4 người tập.
Repo gốc không có file giấy phép. Chỉ dùng để kiểm chứng nội bộ, không đưa dữ liệu vào repo.

## Kết quả (371 chuỗi, rep lấy ở pha thấp nhất)

| Luật | Lỗi | AUC | Ngưỡng hiện tại | Bắt được | Báo nhầm |
|---|---|---|---|---|---|
| Gối chụm (tỉ lệ gối/mắt cá < 0,75) | knees_inward | 1,00 | 0,75 | 0,87 | 0,00 |
| Chưa xuống đủ sâu (góc gối nhỏ nhất > 100°) | not_low_enough | 0,90 | 100° | 0,43 | 0,00 |
| Lưng cúi (độ nghiêng thân > 50°) | front_bent | 0,69 | 50° | 0,00 | 0,00 |
| Plank hông võng (lệch góc > 15°) | arched_back | 0,08 (đảo chiều là 0,92) | 15° | 0,93 | 1,00 |
| Plank hông võng/cúi (lệch góc > 15°) | hunch_back | 0,93 | 15° | 1,00 | 1,00 |

## Đọc kết quả

- **Gối chụm:** luật tốt nhất. Trên dữ liệu này không báo nhầm rep đúng nào.
- **Độ sâu:** ngưỡng 100° bỏ sót hơn một nửa rep chưa đủ sâu. Thử các ngưỡng: 80° bắt được 62%, không báo nhầm rep đúng; 70° bắt được 81% nhưng báo nhầm 15%. Nên cân nhắc đưa ngưỡng về khoảng 80–90°. Chưa đổi trong code vì chỉ có 4 người và dữ liệu là 3D lab, không phải video điện thoại.
- **Lưng cúi:** độ nghiêng thân trong 3D không tách được lỗi này (AUC 0,69). Ngưỡng 50° chưa có căn cứ.
- **Plank:** đo trị tuyệt đối nên không phân biệt võng với cúi. Cần số có dấu (hông thấp hơn đường vai–mắt cá là võng). Baseline của rep đúng đã lệch ~36° trong 3D, nên ngưỡng 15° báo nhầm mọi rep đúng. Kết quả này không chuyển thẳng sang MediaPipe 2D được.

## Hạn chế

- 4 người, chưa có khoảng tin cậy.
- Nhãn lỗi là ánh xạ từ bài báo, không phải nhãn gốc đã kiểm chứng.
- 3D lab không giống video điện thoại từ một góc. Kết quả chỉ cho biết luật có tách được lỗi về nguyên tắc hay không.

## Nhận diện bài trên EC3D (landmark 2D)

Đánh giá `detectExercise` (src/lib/pose/detect-exercise.ts) trên 45 clip gộp rep của cùng một người
và cùng nhãn lỗi: 21 squat, 12 plank, 12 lunge. Dữ liệu được chiếu 3D sang 2D theo (y, −z), rồi ánh xạ
sang chỉ số MediaPipe. Phép chiếu (x, −z) cho góc gối tối thiểu khoảng 13°, không hợp lý với squat,
nên không dùng. Chạy: `EC3D_CLIPS=<clips.json> EC3D_OUT=<out.tsv> npx vitest run tests/pose/ec3d-detect.test.ts`.

Kết quả: 0/21 squat được nhận đúng, 0/12 lunge, 1/12 plank bị nhầm (side-leg-raise).

Nguyên nhân: điểm của chính squat đều tốt (5–10 chu kỳ, biên độ 108–136°), nhưng nhiều bài khác
(high-knees, dead-bug, mountain-climber, kettlebell-swing) dùng cùng chỉ số chính hông–gối–cổ chân,
nên cho điểm giống hệt. Quy tắc "không phân biệt được" khi hai bài gần ngang nhau khiến kết quả thành null.

Hệ quả: chỉ dựa vào chỉ số chính là không đủ để nhận diện. Cần thêm chỉ số phân biệt (ví dụ độ nghiêng
thân, vị trí tay, chụm gối) hoặc so khớp toàn bộ chỉ số của bài. Đây là việc chưa làm.

# GymCoach AI — hướng dẫn cho Claude

Web app huấn luyện viên AI tập gym tại nhà. Giao diện tiếng Việt, giao diện sáng với nhấn xanh ngọc và lime.

## Tech stack

- **Next.js 16** (App Router), **React 19**, **TypeScript** (strict).
- **Tailwind CSS v4** (cấu hình trong `src/app/globals.css`, không có `tailwind.config`).
- **MediaPipe Pose Landmarker** (`@mediapipe/tasks-vision`), chạy hoàn toàn ở client.
- Chưa có backend. Dữ liệu người dùng lưu ở `localStorage` qua một lớp `lib/storage`.
- Lint: ESLint (`npm run lint`). Test: Vitest (sẽ thêm ở bước logic AI).

Next.js 16 có thay đổi so với bản cũ. Trước khi dùng API mới, đọc tài liệu trong
`node_modules/next/dist/docs/` (xem `AGENTS.md`).

## Cấu trúc thư mục

```
src/
  app/                    # route của App Router, chỉ ghép UI, không chứa logic
    layout.tsx            # AppShell + font + theme
    page.tsx              # "/": Landing nếu chưa làm bảng hỏi, Tổng quan nếu đã làm
    onboarding/page.tsx   # bảng hỏi 5 bước (mục tiêu, trình độ, lịch, vùng đau, dụng cụ)
    chat/page.tsx         # Chat với PT (Gemini qua route /api/coach-chat)
    coach/page.tsx        # AI Tập Luyện (camera)
    library/page.tsx      # Thư Viện bài tập
    nutrition/page.tsx    # Thực Đơn & Dinh Dưỡng
    globals.css           # design tokens (màu, font) và Tailwind
  components/
    layout/               # AppShell, SideNav (desktop), BottomNav (mobile), nav-items
    ui/                   # thành phần dùng chung: Card, PageHeader, Button...
  features/               # UI + hook theo từng tính năng, gọi xuống lib/
    coach/                # camera, canvas vẽ khung xương, HUD rep và cảnh báo
    library/              # danh sách, bộ lọc, trang chi tiết bài tập
    nutrition/            # form nhập số liệu, kết quả TDEE/macros, thực đơn
  lib/                    # LOGIC THUẦN TS, không import React, không đụng DOM
    pose/
      geometry.ts         # vector, khoảng cách, góc giữa 3 điểm
      landmarks.ts        # chỉ số khớp MediaPipe (11–28) và hàm lấy điểm có độ tin cậy
      exercises/          # định nghĩa từng bài: pha, ngưỡng, kiểm tra lỗi
      rep-counter.ts      # máy trạng thái đếm rep
    nutrition/
      tdee.ts             # BMR (Mifflin-St Jeor), TDEE, macros theo mục tiêu
      meal-plan.ts        # sinh thực đơn từ macros
    storage/              # đọc/ghi localStorage, có try/catch
  data/                   # dữ liệu tĩnh: danh sách bài tập, món ăn
  types/                  # kiểu dùng chung
tests/                    # test cho lib/ (không test UI trước)
public/
  mediapipe/wasm/         # WASM của MediaPipe, sao chép bởi scripts/sync-mediapipe.mjs
  models/                 # pose_landmarker_lite.task, app tự phục vụ, không gọi CDN lúc chạy
scripts/                  # sync-mediapipe.mjs: chạy sau npm install
```

## Nguyên tắc code

1. **Tách logic khỏi UI.** Mọi phép tính góc khớp, đếm rep, chấm lỗi, TDEE nằm trong
   `src/lib/` dưới dạng hàm thuần. Component và hook chỉ gọi các hàm đó và hiển thị
   kết quả. Lý do: có thể test bằng dữ liệu tổng hợp và debug mà không cần camera.
2. **Hàm thuần không đổi input.** Trả về giá trị mới. Không đọc `Date.now()` hay
   `localStorage` trực tiếp trong `lib/`, truyền thời gian và dữ liệu vào làm tham số.
3. **MediaPipe chỉ chạy ở client.** Mọi file dùng camera có `"use client"` và tải
   mô hình trong `useEffect`. Không import `@mediapipe/tasks-vision` ở server component.
4. **Server component mặc định.** Chỉ thêm `"use client"` khi cần state, effect,
   camera, hoặc sự kiện trình duyệt.
5. **Ngưỡng góc là hằng số có tên** trong `lib/pose/exercises/`, kèm chú thích đơn vị
   (độ) và lý do. Không để số ma thuật trong component.
6. **Độ tin cậy trước khi đo.** Khớp có `visibility < 0.5` coi như không thấy, và
   không chấm lỗi khi thiếu khớp. UI hiển thị "Cần thấy rõ …" thay vì báo lỗi sai.
7. **Kiểu rõ ràng.** Không dùng `any`. Dữ liệu từ `localStorage` và từ JSON phải
   qua kiểm tra kiểu trước khi dùng.
8. **Giao diện.** Giao diện sáng là mặc định. Màu lấy từ token trong `globals.css`
   (nền xanh rêu nhạt, nhấn xanh ngọc và lime). Không hard-code màu trong component. Phải dùng được
   trên điện thoại: bottom nav dưới `md`, sidebar từ `md` trở lên.
9. **Ngôn ngữ.** Chữ hiển thị cho người dùng có hai ngôn ngữ, Việt (mặc định) và Anh, đặt trong `src/lib/i18n/messages.ts` (khoá `VI` và `EN`, EN được kiểm tra đủ khoá). Trong component dùng `useLocale().t("khoa")`, không viết chữ cứng. Chữ do server hoặc `lib/` sinh ra cần khoá riêng hoặc ghi rõ là còn tiếng Việt. Tên biến, hàm, comment
   là tiếng Anh hoặc tiếng Việt không dấu nhất quán trong một file. Comment giải
   thích lý do, không mô tả lại code.
10. **Thay đổi nhỏ, kiểm chứng được.** Mỗi thay đổi logic đi kèm test. Trước khi
    báo xong: `npm run lint`, `npm run build`, và test pass.

## Lệnh thường dùng

```bash
npm run dev      # chạy local (camera cần localhost hoặc HTTPS)
npm run build    # kiểm tra kiểu và build production
npm run lint
```

## Định hướng UX (kiểu VIKA) cho trang `/coach`

Trang `/coach` là một luồng buổi tập có 4 bước, không phải một màn hình camera đơn lẻ:

1. **Lộ trình tuần.** Người dùng chọn mục tiêu (giảm mỡ, tăng cơ, sức bền). Từ đó
   app hiện buổi tập của hôm nay. Một buổi gồm nhiều bài, mỗi bài gồm nhiều hiệp
   (set), mỗi hiệp gồm nhiều rep.
2. **Vào vị trí (Calibration).** Camera kiểm tra toàn bộ khớp cần thiết đã nằm
   trong khung hình với độ tin cậy đủ cao chưa (`lib/pose/calibration.ts`). Khi đủ,
   UI đếm ngược 3–2–1 rồi mới bắt đầu. Nếu thiếu khớp, hiển thị đúng khớp đang thiếu
   (ví dụ "Lùi ra để thấy cổ chân").
3. **Đang tập (Active Set).** Hiển thị số rep chuẩn lớn ở giữa, phần khung xương
   tô đỏ đúng đoạn xương đang sai, và một câu nhắc sửa form ngắn. Chỉ một câu
   nhắc tại một thời điểm, ưu tiên lỗi nặng.
4. **Nghỉ giữa hiệp và tổng kết.** Sau mỗi hiệp: đồng hồ nghỉ đếm ngược, rồi người
   dùng chọn cảm nhận **Nhẹ / Vừa sức / Nặng**. Cảm nhận này dùng để gợi ý tải và
   số rep cho hiệp sau. Hết buổi: tổng kết số rep chuẩn, tổng số lần thực hiện,
   và lỗi hay gặp nhất.

**Triết lý "Form trước, số sau".** Số rep hiển thị cho người dùng là **số rep
chuẩn**, không phải tổng số lần họ làm. Một rep chỉ tính là chuẩn khi:
- đạt đủ độ sâu (góc chính chạm ngưỡng mục tiêu), và
- không dính lỗi nặng (`severity: "major"`).

Lỗi nhẹ (`severity: "minor"`) chỉ hiện câu nhắc, không làm mất rep chuẩn.
Mọi lần thực hiện đều được tính vào `totalAttempts` để tổng kết, nhưng không cộng
vào `validReps`. Không có lần thực hiện nào bị bỏ qua khi đã đủ dài để là một rep
(rep quá nhanh do nhiễu bị loại khỏi cả hai số).

## Đợt nâng cấp PT cá nhân (đang triển khai)

Quy tắc: giữ nguyên logic cốt lõi và bộ test hiện có trong `src/lib/`. Mọi dữ liệu mới
lưu localStorage đều phải có trong Backup/Restore JSON. Xong đợt nào thì chạy test, tsc,
lint, build rồi mới làm đợt tiếp theo.

- **Đợt A: trải nghiệm buổi tập (`/coach`)**
  1. Âm thanh (Web Audio API, không tải file ngoài): beep đếm ngược, repSuccess, formWarning
     (cooldown 3 giây), restDone. Nút bật/tắt riêng. Gợi ý nhịp thở theo từng bài.
  2. Khởi động 2–3 phút trước Calibration, giãn cơ sau buổi (lọc theo nhóm cơ đã tập).
     Có nút bỏ qua. Không mở camera AI ở hai bước này.
- **Đợt B: cá nhân hoá & theo dõi cơ thể**
  3. Chọn vùng nhạy cảm (gối, cổ tay, lưng dưới, vai), tự thay bài gây áp lực bằng bài an toàn.
  4. Bản đồ nhóm cơ (heatmap SVG) trên `/progress` theo 7 ngày gần nhất.
  5. Cân nặng, số đo vòng eo/mông với biểu đồ xu hướng; theo dõi uống nước
     (cân nặng × 35 ml, làm tròn 100 ml).

## Lộ trình hoàn thiện (chuẩn VIKA)

Triển khai từng giai đoạn. Mỗi giai đoạn phải pass test, lint, tsc và build rồi mới
sang giai đoạn tiếp theo, và phải được người dùng duyệt trước khi chuyển.

- **Giai đoạn 1: lõi AI Coach và mở rộng bài tập** (đang làm)
  - Bài AI mới: Plank (đếm giây giữ đúng tư thế), Lunges, Glute bridge, Jumping jack.
  - Chế độ Debug: nút bật/tắt hiển thị số đo góc khớp theo thời gian thực.
  - Tập nhanh: chọn một bài, số hiệp, mục tiêu và thời gian nghỉ rồi tập ngay.
- **Giai đoạn 2: lịch sử, streak, tiến độ** (`/progress`)
  - Lưu lịch sử chi tiết mỗi buổi vào localStorage, gồm tỷ lệ rep chuẩn và cảm nhận.
  - Streak, lịch tuần, biểu đồ tỷ lệ rep chuẩn, 3 lỗi cần cải thiện nhất.
  - Gợi ý tăng độ khó khi cảm nhận "Nhẹ" (+2 rep hoặc +10 giây).
- **Giai đoạn 3: thư viện và thực đơn**
  - Thư viện: minh họa tư thế (SVG), tự tạo buổi tập từ các bài AI.
  - Thực đơn: tick "Đã ăn" để theo dõi calo thực tế, đổi lẻ từng bữa, lưu thực đơn yêu thích.
- **Giai đoạn 4: PWA trên điện thoại**
  - manifest và icon để thêm vào màn hình chính, giữ sáng màn hình (Wake Lock).
  - Xuất và nhập dữ liệu dạng JSON để không mất dữ liệu.

Giới hạn đã biết ở Giai đoạn 1: Lunge chưa kiểm tra gối vượt mũi chân. Jumping jack chỉ
đếm theo tay, chưa kiểm tra độ dang chân. Các ngưỡng của Glute bridge và Jumping jack
chưa được kiểm chứng bằng video thật.

## Trạng thái các bước

- **Bước 1 (xong):** lõi `src/lib/pose/` (góc khớp, calibration, cấu hình bài tập,
  máy đếm rep) kèm unit test.
- **Bước 2 (xong):** ghép MediaPipe vào `/coach` theo 4 bước. Code nằm trong
  `src/features/coach/`: `CoachApp` điều phối, `CameraStage` chạy vòng lặp nhận dạng,
  `useMediaPipe` tải model, `useVideoSource` quản lý webcam và video thử.
  Logic luồng nằm trong `src/lib/session/workout.ts` (reducer thuần, có test).
- **Bước 3 (xong):** Thư Viện (`src/data/exercises.ts`, `/library`, `/library/[id]`)
  và Thực Đơn (`src/lib/nutrition/` gồm tdee và meal-plan, `/nutrition`). Bài có
  `aiSupported: true` mở `/coach?exercise=<id>` với bài đó đứng đầu buổi tập.
- **Thêm bài AI mới:** tạo config trong `src/lib/pose/exercises/`, đánh `aiSupported`
  trong `src/data/exercises.ts`, rồi thêm vào `EXERCISES` trong `lib/pose/exercises/index.ts`.

Quy tắc khi làm `features/coach/`: không đưa logic vào component. Mọi quyết định
"có đếm rep không", "có nhắc không", "sang bước nào" đều nằm trong `lib/`.

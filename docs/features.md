# GymCoach AI: tài liệu tính năng và cấu trúc code

Tài liệu dành cho thành viên nhóm. Đối chiếu với repo ngày 2026-12-08: 113 bài tập (24 trong `exercises.ts`, 89 trong `exercises-extra.ts`), 127 file test với 814 test (Vitest, đều pass).

## 1. Cách app vận hành

- **Khách chưa đăng nhập** thấy trang giới thiệu (`/`), có thể xem thư viện, thực đơn và tập thử. Dữ liệu cá nhân lưu trên thiết bị.
- **Người dùng đã đăng nhập** thấy tổng quan sau khi làm bảng hỏi. Dữ liệu đồng bộ qua `/api/data`.
- **Tài khoản admin** được chuyển sang khu quản trị `/admin`, không có giao diện tập luyện.
- Thanh điều hướng: sidebar trên máy tính (từ `md` trở lên), bottom nav trên điện thoại.

## 2. Tính năng theo màn hình

### Hôm nay
- **Tổng quan (`/`)**: buổi tập hôm nay, lịch 7 ngày, số liệu tuần, nhóm cơ đã tập, card đau nhức (`SorenessCard`).
- **Bảng hỏi (`/onboarding`)**: 5 bước gồm mục tiêu, trình độ, lịch tập, vùng đau, dụng cụ. Kết quả dùng để sinh lộ trình ban đầu.

### Tập luyện
- **AI tập luyện (`/coach`)**: luồng 4 bước (chọn buổi, vào vị trí, tập, nghỉ và tổng kết).
  - Nhận dạng tư thế bằng MediaPipe Pose, chạy trên trình duyệt. Nguồn hình là webcam hoặc video tải lên.
  - Đếm rep chuẩn. Rep chỉ tính khi đủ độ sâu và không có lỗi nặng. Plank đếm theo giây giữ đúng tư thế.
  - Nhắc sửa form, mỗi lúc một câu, ưu tiên lỗi nặng. Khung xương tô đỏ đoạn đang sai.
  - Tempo, đối xứng hai bên, kiểm tra góc khớp theo thời gian thực (chế độ debug).
  - Chế độ hẹn giờ theo khung thời gian (`TimeBoxPanel`).
  - Âm thanh (beep đếm ngược, báo rep, cảnh báo form, hết nghỉ), rung khi có rep chuẩn hoặc cảnh báo, gợi ý nhịp thở.
  - Đọc câu nhắc bằng giọng nói (trình duyệt hoặc giọng Gemini qua `/api/coach-voice`).
  - Giữ màn hình sáng khi tập (Wake Lock).
  - Ghi lại lỗi form đã chụp (`mistakeCapture`), và tự điều chỉnh ngưỡng theo bài (`/api/exercise-tuning`).
  - Có thể bắt đầu từ một bài cụ thể qua `/coach?exercise=<id>`.
- **Kiểm tra kỹ thuật (`/coach/check`)**: báo tư thế đang đúng hay cần sửa, không đếm rep.
- **Thư viện (`/library`, `/library/[id]`)**: 113 bài, tìm theo tên và lọc theo nhóm cơ. Ảnh minh họa và video mẫu. Bài có `aiSupported` mở được trên trang AI. Ảnh chỉ hiện ở thư viện và trang giới thiệu, không hiện ở chi tiết bài.
- **Lộ trình (`/lo-trinh`)**: lộ trình theo tuần và theo mục tiêu. Có lịch tập thích ứng theo độ phục hồi và lịch sử, xoay vòng nhóm cơ, gợi ý nghỉ nhẹ (deload) khi form giảm hoặc mệt nhiều buổi liền. Tập tùy chỉnh (routine): chọn bài, sắp thứ tự, lưu lại.
- **Nhắc giờ tập**: đặt giờ nhắc và xuất lịch dạng `.ics`.
- **Bản in (`/in-ke-hoach`)**: in kế hoạch tập.

### Theo dõi
- **Thực đơn (`/nutrition`)**: BMR (Mifflin-St Jeor), TDEE, macro theo mục tiêu, thực đơn gợi ý, nhật ký ăn uống, nước uống (cân nặng × 35 ml, làm tròn 100 ml), danh sách đi chợ, công thức món ăn. Có thể phân tích món ăn bằng ảnh qua `/api/analyze-food` và tạo công thức qua `/api/generate-recipe`.
- **Tiến độ (`/progress`)**:
  - Lịch tháng và lịch sử buổi tập.
  - Bản đồ nhóm cơ (heatmap SVG) theo 7 ngày gần nhất.
  - Khối lượng tập theo nhóm cơ.
  - Kỷ lục cá nhân, mục tiêu, thử thách.
  - Cân nặng, số đo vòng eo và vòng mông, BMI (ngưỡng WHO), biểu đồ xu hướng.
  - Chạy hoặc đạp xe: nhập file GPX/TCX, tính quãng đường, thời gian, tốc độ.
  - Nhật ký lỗi form và các lần chỉnh sửa, phân tích video đã ghi.
  - Báo cáo tuần, có gợi ý tải cho tuần sau.
  - Đau nhức theo ngày, gợi ý giảm tải khi đau khớp hoặc gân nhẹ (chỉ là gợi ý, không chẩn đoán).
  - Tạo ảnh chia sẻ kết quả.
  - Sao lưu và khôi phục toàn bộ dữ liệu dạng JSON, có kiểm tra trước khi ghi đè.
  - Cài đặt giọng nói.

### Hỗ trợ
- **Chat với PT AI (`/chat`)**: hỏi đáp với Gemini qua `/api/pt-chat` và `/api/coach-chat`. Có lớp an toàn (`lib/safety`) cho câu hỏi có dấu hiệu nguy hiểm, không đưa chẩn đoán y khoa. Câu hỏi thường gặp được trả lời tự động, không gọi AI.
- **Cộng đồng (`/community`, `/community/view`)**: đặt câu hỏi, trả lời, đánh dấu hữu ích, báo cáo nội dung. Có kiểm duyệt nội dung (`lib/community/moderation`).
- **Góc chuyên gia (`/expert`)**: chủ đề do chuyên gia soạn.
- **Phòng tập (`/gyms`)**: tạo link tìm phòng tập trên Google Maps. Không lưu vị trí người dùng.
- **Bạn tập cùng (`/buddy`)**: ghép bạn tập theo mục tiêu, khu vực và trình độ. Có gửi lời mời và phản hồi (`/api/buddy`, `/api/buddy/request`, `/api/buddy/respond`).

### Tài khoản và khác
- **Đăng nhập (`/auth`)**: đăng ký, đăng nhập, xác nhận email, gửi lại email xác nhận, đăng xuất, phiên đăng nhập.
- **Chính sách (`/privacy`)**.
- **Song ngữ**: Việt (mặc định) và Anh, khoá chữ trong `src/lib/i18n/messages.ts`.
- **PWA**: manifest (`src/app/manifest.ts`), service worker (`public/sw.js`) cache trang và file tĩnh để dùng khi mất mạng. API và dữ liệu người dùng không bao giờ được cache.

## 3. Khu quản trị (`/admin/*`)

Chỉ tài khoản admin thấy.

| Trang | Chức năng |
|---|---|
| Tổng quan (`/admin/overview`) | Số liệu chung |
| Người dùng (`/admin/users`) | Danh sách, tóm tắt từng người (`/api/admin/users/[email]`) |
| Lượng sử dụng (`/admin/usage`) | Số lượt gọi AI theo ngày |
| Quy tắc chat (`/admin/rules`) | Quy tắc cho PT chat (`/api/admin/rules`) |
| Câu hỏi cộng đồng (`/admin/questions`, `/admin/community`) | Duyệt và xử lý nội dung |
| Bài tập (`/admin/exercises`) | Chỉnh ngưỡng bài tập (`/api/admin/exercise-tuning`) |
| PT chat (`/admin/pt-chat`) | Xem hội thoại PT |
| Cài đặt (`/admin/settings`) | Cờ tính năng (`/api/admin/flags`), kiểm tra Gemini (`/api/admin/gemini-check`), gửi lại email xác nhận (`/api/admin/resend-verify`) |

## 4. API

| Nhóm | Route | Chức năng |
|---|---|---|
| Tài khoản | `/api/auth/signup`, `login`, `logout`, `me`, `verify`, `resend` | Đăng ký, đăng nhập, phiên, xác nhận email |
| Dữ liệu | `/api/data` | Đồng bộ dữ liệu người dùng |
| AI | `/api/coach-chat`, `/api/pt-chat` | Chat với PT |
| AI | `/api/coach-tip` | Câu nhắc khi tập |
| AI | `/api/coach-voice` | Đọc câu nhắc bằng giọng Gemini (có hạn mức theo ngày) |
| AI | `/api/analyze-food`, `/api/generate-recipe` | Phân tích món ăn, tạo công thức |
| Tinh chỉnh | `/api/exercise-tuning`, `/api/rules` | Ngưỡng bài tập và quy tắc chat |
| Cộng đồng | `/api/community/questions`, `[id]`, `[id]/answers`, `[id]/helpful`, `[id]/report` | Hỏi đáp |
| Bạn tập | `/api/buddy`, `/api/buddy/request`, `/api/buddy/respond` | Ghép bạn tập |
| Admin | `/api/admin/*` | Xem Mục 3 |

Giới hạn lượt gọi: mỗi route AI có hạn mức theo ngày, khách chưa đăng nhập có hạn mức thấp hơn (`lib/server/rate-limit.ts`).

## 5. Cấu trúc code

```
src/
  app/          Route App Router. Chỉ ghép UI, không chứa logic.
                (page.tsx cho từng màn hình, api/ cho route server, manifest.ts)
  features/     UI và hook theo tính năng, gọi xuống lib/
    coach/        CoachApp, CameraStage, MovementStep, RestStep, DoneStep,
                  FormCheckApp, TimeBoxPanel, useMediaPipe, useVideoSource,
                  useWakeLock, sfx, speech, remoteVoice, draw
    home/         DashboardApp, LandingPage, HomeGate, TodayPanel, SorenessCard
    progress/     ProgressApp và các card: Calendar, Volume, Records, Goals,
                  Challenges, Cardio, BodyMetrics, WeeklyReport, MuscleHeatmap,
                  Backup, Reminder, Mistakes, Corrections, VideoReview, ShareCard
    nutrition/, library/, chat/, community/, expert/, gyms/, buddy/
    program/, routine/, planner/, onboarding/, auth/, admin/, i18n/, print/
  lib/          LOGIC THUẦN TS, không import React, không đụng DOM
    pose/         Góc khớp, calibration, đếm rep, tempo, đối xứng, hold (plank)
      exercises/  116 file cấu hình: pha, ngưỡng, kiểm tra lỗi từng bài
    session/      Reducer buổi tập, deload, double progression, khởi động, giãn cơ
    planner/      Lộ trình hôm nay, lịch thích ứng
    nutrition/    TDEE, macro, thực đơn, nước, đi chợ, nhật ký ăn
    progress/     Lịch sử, heatmap, streak, kỷ lục, xu hướng, xuất CSV
    program/      Lịch tập theo tuần, xuất .ics, điều chỉnh khi nghỉ lâu
    coach-chat/   Trả lời tự động, ngữ cảnh, trí nhớ hội thoại, Gemini
    community/    Nghiệp vụ hỏi đáp, kiểm duyệt
    safety/       Lọc câu hỏi nguy hiểm trong chat
    server/       Chạy phía server: tài khoản, session, mail, kv,
                  rate-limit, lưu cộng đồng, lưu chat PT, tts
    voice/, audio/, body/, cardio/, pain/, recovery/, reminder/, routine/,
    report/, daily/, library/, mistakes/, onboarding/, backup/, admin/
    storage/      Đọc ghi localStorage, có try/catch
  components/   layout (AppShell, SideNav, BottomNav, nav-items), ui (Card,
                PageHeader, Section, ProgressRing, LoadingPanel)
  data/         Dữ liệu tĩnh: exercises.ts, exercises-extra.ts (113 bài),
                exercise-photos.ts, demo-videos.ts, dishes.ts, foods.ts,
                beginner-plan.ts, expert-topics.ts, pt-knowledge.ts, guide-links.ts
  hooks/        useStoredValue, useTodayKey
  types/        Kiểu dùng chung
tests/          Test cho lib/ (Vitest)
public/
  exercises/    Ảnh minh họa bài tập (.webp)
  library/      Banner thư viện
  mediapipe/wasm/  WASM MediaPipe, sao chép bởi scripts/sync-mediapipe.mjs
  models/       pose_landmarker_lite.task (app tự phục vụ)
  sw.js         Service worker, icon PWA
```

Nguyên tắc: tách logic khỏi UI, hàm trong `lib/` là hàm thuần (không đọc `Date.now()` hay localStorage), ngưỡng góc là hằng số có tên kèm đơn vị, mọi dữ liệu từ localStorage đều kiểm tra kiểu trước khi dùng. Chi tiết trong `CLAUDE.md`.

## 6. Dịch vụ bên ngoài

- **Google Gemini** (`@google/genai`): chat với PT, phân tích món ăn, tạo công thức, câu nhắc khi tập, giọng đọc.
- **MediaPipe Pose Landmarker**: nhận dạng tư thế, chạy trên trình duyệt.
- **Email** (`nodemailer`): xác nhận tài khoản.
- **Google Maps**: chỉ tạo link tìm phòng tập, không gọi API.

## 7. Lệnh thường dùng

```bash
npm run dev       # chạy local, camera cần localhost hoặc HTTPS
npm run build     # kiểm tra kiểu và build production
npm run lint
npx vitest run    # chạy test
```

Lưu ý: `npm run build` cần tải Google Fonts. Máy không có mạng ra ngoài có thể không build được.

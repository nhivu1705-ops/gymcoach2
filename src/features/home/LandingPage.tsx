import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PoseFigure } from "@/features/library/PoseFigure";
import { EXERCISES } from "@/data/exercises";

const AI_COUNT = EXERCISES.filter((e) => e.aiSupported).length;

const FEATURES = [
  { title: "AI đếm rep và sửa form", text: "Camera nhận diện khớp, chỉ rep chuẩn mới được tính, và nhắc đúng lỗi đang mắc." },
  { title: "Thư viện có minh hoạ", text: `${EXERCISES.length} bài kèm hình minh hoạ, cách làm và lỗi hay gặp. ${AI_COUNT} bài tập được ngay với camera.` },
  { title: "Thực đơn và calo", text: "Gợi ý thực đơn theo mục tiêu, theo dõi món đã ăn, và chụp ảnh để ước lượng calo." },
  { title: "Tiến độ và thử thách", text: "Chuỗi ngày, bản đồ nhóm cơ đã tập, thử thách 7–30 ngày và huy hiệu." },
];

const STEPS = [
  "Trả lời 5 câu ngắn về mục tiêu, trình độ, lịch tập và vùng cần chú ý.",
  "Mở trang Tổng quan để xem trọng tâm và buổi tập của hôm nay.",
  "Bấm bắt đầu, đặt điện thoại nhìn ngang và tập. AI lo phần đếm.",
];

export function LandingPage() {
  return (
    <div className="flex flex-col gap-12 p-5 md:p-10">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <span className="w-fit rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">Huấn luyện viên AI tại nhà</span>
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
            Tập đúng form,
            <br />
            <span className="text-accent">mỗi ngày một chút.</span>
          </h1>
          <p className="max-w-lg text-base text-muted">
            GymCoach đếm rep bằng camera, nhắc khi form sai và điều chỉnh buổi tập theo thể trạng của bạn. Không cần phòng gym.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/auth?signup=1" className="rounded-full bg-accent px-6 py-3.5 text-base font-black text-accent-ink shadow-[0_0_30px_rgba(198,255,0,0.3)]">
              Bắt đầu miễn phí
            </Link>
            <Link href="/auth" className="rounded-full border border-white/15 px-6 py-3.5 text-base font-bold text-text transition-colors hover:border-white/30">
              Đăng nhập
            </Link>
          </div>
          <p className="text-xs text-muted">Đăng ký bằng email và mật khẩu. Dữ liệu tập được đồng bộ theo tài khoản.</p>
        </div>

        <div className="relative flex items-center justify-center gap-4">
          <div className="absolute inset-0 -z-10 rounded-full bg-accent/10 blur-3xl" aria-hidden />
          <Card className="flex flex-col items-center gap-2 p-6">
            <PoseFigure exerciseId="squat" label="Squat" compact />
            <span className="text-sm font-bold">Squat</span>
          </Card>
          <Card className="mt-10 flex flex-col items-center gap-2 p-6">
            <PoseFigure exerciseId="pushup" label="Chống đẩy" compact />
            <span className="text-sm font-bold">Chống đẩy</span>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {FEATURES.map((f) => (
          <Card key={f.title} className="flex flex-col gap-2">
            <h2 className="font-black">{f.title}</h2>
            <p className="text-sm text-muted">{f.text}</p>
          </Card>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Bắt đầu trong 3 bước</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s}>
              <Card className="flex h-full gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-black text-accent-ink">{i + 1}</span>
                <p className="text-sm">{s}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <p className="text-xs text-muted">
        GymCoach là công cụ hỗ trợ tập luyện, không thay thế bác sĩ hay huấn luyện viên trực tiếp. Nếu đau hoặc chóng mặt, dừng lại và gặp bác sĩ.
      </p>
    </div>
  );
}

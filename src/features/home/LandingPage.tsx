import Link from "next/link";
import { Camera, Dumbbell, Salad, TrendingUp, Zap } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PoseFigure } from "@/features/library/PoseFigure";
import { EXERCISES } from "@/data/exercises";

const AI_COUNT = EXERCISES.filter((e) => e.aiSupported).length;

const FEATURES = [
  { icon: Camera, tone: "accent", title: "AI đếm rep và sửa form", text: "Camera nhận diện khớp, chỉ rep chuẩn mới được tính, và nhắc đúng lỗi đang mắc." },
  { icon: Dumbbell, tone: "accent", title: "Thư viện có minh hoạ", text: `${EXERCISES.length} bài kèm hình minh hoạ, cách làm và lỗi hay gặp. ${AI_COUNT} bài tập được ngay với camera.` },
  { icon: Salad, tone: "coral", title: "Thực đơn và calo", text: "Gợi ý thực đơn theo mục tiêu, theo dõi món đã ăn, và chụp ảnh để ước lượng calo." },
  { icon: TrendingUp, tone: "coral", title: "Tiến độ và thử thách", text: "Chuỗi ngày, bản đồ nhóm cơ đã tập, thử thách 7–30 ngày và huy hiệu." },
] as const;

const STEPS = [
  "Trả lời 5 câu ngắn về mục tiêu, trình độ, lịch tập và vùng cần chú ý.",
  "Mở trang Tổng quan để xem trọng tâm và buổi tập của hôm nay.",
  "Bấm bắt đầu, đặt điện thoại nhìn ngang và tập. AI lo phần đếm.",
];

// Khung camera thu nhỏ: viền kính mờ, chấm AI LIVE, pill form và bộ đếm rep. Chỉ là minh hoạ, không chạy camera thật.
function CameraMockup({ exerciseId, label, reps, form }: { exerciseId: string; label: string; reps: number; form: number }) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-slate-900/60 p-3 shadow-lg shadow-black/30 backdrop-blur-md">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-1 text-text">
          <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          AI LIVE
        </span>
        <span className="rounded-full bg-black/40 px-2 py-1 tabular-nums text-text">{reps} rep</span>
      </div>
      <div className="flex justify-center py-2">
        <PoseFigure exerciseId={exerciseId} label={label} compact />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 text-sm font-bold">{label}</span>
        <span className="whitespace-nowrap rounded-full border border-accent/20 bg-accent/15 px-2 py-1 text-[10px] font-bold tabular-nums text-accent">Form chuẩn {form}%</span>
      </div>
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/[0.06] bg-slate-950/60 px-5 py-3 backdrop-blur-xl md:px-10">
        <Link href="/" className="flex items-center gap-2 text-lg font-black tracking-tight">
          <Zap aria-hidden className="h-5 w-5 text-accent" />
          GYM<span className="text-accent">COACH</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/auth" className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-bold text-muted transition-colors hover:text-text md:px-4">
            Đăng nhập
          </Link>
          <Link href="/auth?signup=1" className="whitespace-nowrap rounded-full bg-accent px-3 py-2 text-sm font-black text-accent-ink shadow-[0_0_20px_rgba(16,185,129,0.25)] md:px-4">
            <span className="md:hidden">Đăng ký</span>
            <span className="hidden md:inline">Bắt đầu miễn phí</span>
          </Link>
        </nav>
      </header>

      <div className="flex flex-col gap-12 p-5 md:p-10">
        <section className="grid items-center gap-10 md:grid-cols-2">
          <div className="flex flex-col gap-6">
            <span className="w-fit rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">Huấn luyện viên AI tại nhà</span>
            <h1 className="text-4xl font-black leading-[1.2] tracking-tight md:text-6xl">
              Tập đúng form,
              <br />
              <span className="text-accent">mỗi ngày một chút.</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted">
              GymCoach đếm rep bằng camera, nhắc khi form sai và điều chỉnh buổi tập theo thể trạng của bạn. Không cần phòng gym.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/auth?signup=1" className="rounded-full bg-accent px-6 py-3.5 text-base font-black text-accent-ink shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                Bắt đầu miễn phí
              </Link>
              <Link href="/auth" className="rounded-full border border-white/15 px-6 py-3.5 text-base font-bold text-text transition-colors hover:border-white/30">
                Đăng nhập
              </Link>
            </div>
            <p className="text-xs text-muted">Đăng ký bằng email và mật khẩu. Dữ liệu tập được đồng bộ theo tài khoản.</p>
          </div>

          <div className="relative grid grid-cols-2 items-start gap-4">
            <div aria-hidden className="absolute inset-0 -z-10 rounded-full bg-accent/10 blur-3xl" />
            <CameraMockup exerciseId="squat" label="Squat" reps={12} form={96} />
            <div className="mt-10">
              <CameraMockup exerciseId="pushup" label="Chống đẩy" reps={8} form={91} />
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            const color = f.tone === "coral" ? "bg-coral/15 text-coral" : "bg-accent/15 text-accent";
            return (
              <Card key={f.title} className="flex flex-col gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <h2 className="font-black leading-[1.2]">{f.title}</h2>
                <p className="text-sm leading-relaxed text-muted">{f.text}</p>
              </Card>
            );
          })}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Bắt đầu trong 3 bước</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s}>
                <Card className="flex h-full flex-col gap-3">
                  <span className="text-3xl font-black tabular-nums text-accent/80">{String(i + 1).padStart(2, "0")}</span>
                  <p className="text-sm leading-relaxed">{s}</p>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <p className="text-xs leading-relaxed text-muted">
          GymCoach là công cụ hỗ trợ tập luyện, không thay thế bác sĩ hay huấn luyện viên trực tiếp. Nếu đau hoặc chóng mặt, dừng lại và gặp bác sĩ.
        </p>
      </div>
    </div>
  );
}

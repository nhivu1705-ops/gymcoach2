// Video mẫu do AI tạo, gắn theo id bài tập.
// Cách thêm video mới: đặt file mp4 vào public/videos/<id>.mp4 (ví dụ lunge.mp4). Script sync-demo-videos tự nhận diện khi dev/build.
// Trong đây chỉ cần thêm mục khi muốn ghi chú hoặc link Canva cho bài đó.
import { GENERATED_DEMO_SRC } from "./demo-videos.generated";

export interface DemoVideo {
  /** Link xem trên Canva để người dùng mở bản gốc. Không dùng link preview/download vì chúng hết hạn. */
  viewUrl?: string;
  /** Ghi chú hiển thị, để người dùng biết đây là video mô phỏng */
  note: string;
  /** Đường dẫn file mp4. Mặc định lấy từ public/videos/<id>.mp4 nếu có. */
  src?: string;
}

const NOTE_AI = "Người mẫu hư cấu do AI tạo, chỉ để xem động tác. Không thay thế hướng dẫn trực tiếp.";

const CONFIG: Partial<Record<string, DemoVideo>> = {
  squat: {
    viewUrl: "https://www.canva.com/V/VAHcv_ytaEY",
    note: "Người mẫu hư cấu do AI tạo, chỉ để xem động tác. Không thay thế hướng dẫn trực tiếp.",
  },
};

/** Trả về video mẫu của bài, hoặc null nếu bài chưa có video nào. */
export function demoVideoFor(exerciseId: string): DemoVideo | null {
  const src = GENERATED_DEMO_SRC[exerciseId] ?? CONFIG[exerciseId]?.src;
  const cfg = CONFIG[exerciseId];
  if (!src && !cfg?.viewUrl) return null;
  return { note: cfg?.note ?? NOTE_AI, viewUrl: cfg?.viewUrl, src };
}

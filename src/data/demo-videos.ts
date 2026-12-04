// Video mẫu do AI tạo (Canva), gắn theo id bài tập. Link mở trên Canva nên không cần tải file vào repo.
// Thêm bài mới: thêm một dòng với id trong src/data/exercises.ts và link xem của video.
export interface DemoVideo {
  /** Link xem trên Canva. Không dùng link preview/download vì chúng hết hạn sau vài giờ. */
  viewUrl: string;
  /** Ghi chú hiển thị cạnh nút, để người dùng biết đây là video mô phỏng */
  note: string;
  /** Đường dẫn file mp4 trong public/ (ví dụ "/videos/squat-demo.mp4"). Có thì phát ngay trên web, không có thì chỉ hiện link Canva. */
  src?: string;
}

export const DEMO_VIDEOS: Partial<Record<string, DemoVideo>> = {
  squat: {
    viewUrl: "https://www.canva.com/V/VAHcv_ytaEY",
    note: "Video mô phỏng do AI tạo với người mẫu hư cấu, 10 giây, chỉ để tham khảo động tác.",
  },
};

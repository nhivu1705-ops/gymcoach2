// Trang tĩnh, không cần trạng thái. Nội dung còn tiếng Việt vì là văn bản pháp lý riêng của app.
import { PageHeader } from "@/components/ui/PageHeader";

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Quyền riêng tư" description="GymCoach lưu gì, lưu ở đâu và khi nào dữ liệu rời khỏi máy bạn." />
      <div className="flex flex-col gap-4 p-5 md:p-8 text-sm leading-6 text-text">
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">Camera và tư thế</h2>
          <p>Nhận diện tư thế chạy ngay trên trình duyệt của bạn. Hình ảnh camera không được tải lên máy chủ.</p>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">Dữ liệu tập luyện</h2>
          <p>Lịch sử buổi tập, số đo và thực đơn được lưu trong bộ nhớ của trình duyệt. Bạn có thể xuất toàn bộ dữ liệu dạng JSON ở trang Tiến độ.</p>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">Trợ lý AI</h2>
          <p>Tin nhắn gửi cho trợ lý AI được chuyển đến nhà cung cấp mô hình mà quản trị viên cấu hình. Đừng gửi thông tin y tế nhạy cảm vào khung chat.</p>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">Gym buddy</h2>
          <p>Chỉ người bật &ldquo;tìm bạn tập&rdquo; mới được gợi ý. Người khác thấy tên hiển thị, mục tiêu, trình độ và khu vực bạn nhập. Email và số điện thoại không được hiện. Bạn có thể tắt bất cứ lúc nào.</p>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">Vị trí</h2>
          <p>Khi tìm phòng tập, GymCoach không lấy vị trí của bạn. Link chỉ mở Google Maps với khu vực bạn tự nhập.</p>
        </section>
      </div>
    </>
  );
}

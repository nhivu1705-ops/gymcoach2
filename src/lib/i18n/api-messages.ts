// Thông báo lỗi do máy chủ trả về bằng tiếng Việt. Giao diện tra bảng này để hiện đúng ngôn ngữ;
// chuỗi không có trong bảng thì hiện nguyên văn.
import type { MessageKey } from "./messages";

const API_MESSAGE_KEY: Record<string, MessageKey> = {
  "AI chưa trả lời được lúc này.": "api.s.0",
  "AI chưa trả lời được, thử lại sau.": "api.s.1",
  "Chat với PT đang tạm tắt. Thử lại sau.": "api.s.2",
  "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Thêm biến này trong Vercel rồi Redeploy.": "api.s.3",
  "Chưa cấu hình GEMINI_API_KEY.": "api.s.4",
  "Chưa kết nối kho dữ liệu (Upstash) cho bản Production trên Vercel. Kiểm tra Storage rồi Redeploy.": "api.s.5",
  "Chưa đặt SESSION_SECRET trên Vercel.": "api.s.6",
  "Dữ liệu gửi lên không đúng định dạng.": "api.s.7",
  "Dữ liệu hiệp không đúng định dạng.": "api.s.8",
  "Dữ liệu quá lớn để lưu.": "api.s.9",
  "Email chưa được xác nhận. Kiểm tra hộp thư (kể cả mục spam) hoặc gửi lại thư xác nhận.": "api.s.10",
  "Email không hợp lệ.": "api.s.11",
  "Email này không dùng để đăng ký.": "api.s.12",
  "Email này đã có tài khoản. Hãy đăng nhập.": "api.s.13",
  "Hôm nay đã hết lượt nhận xét của AI.": "api.s.14",
  "Hôm nay đã hết lượt đọc giọng nói.": "api.s.15",
  "Kho dữ liệu lỗi khi tạo tài khoản. Thử lại sau ít phút.": "api.s.16",
  "Không lưu được dữ liệu.": "api.s.17",
  "Không đăng nhập được. Kiểm tra kho dữ liệu rồi thử lại.": "api.s.18",
  "Không đọc được giọng nói lúc này.": "api.s.19",
  "Không đọc được tài khoản.": "api.s.20",
  "Mục tiêu hoặc trình độ không hợp lệ.": "api.s.21",
  "Nhập khu vực để tìm bạn gần bạn.": "api.s.22",
  "Nội dung đọc trống hoặc quá dài.": "api.s.23",
  "Thiếu trạng thái tham gia.": "api.s.24",
  "Tin nhắn cuối phải là của bạn.": "api.s.25",
  "Tin nhắn không đúng định dạng.": "api.s.26",
  "Đăng nhập để dùng ước lượng công thức.": "api.recipeLogin",
  "Hôm nay bạn đã hết lượt ước lượng món. Thử lại vào ngày mai.": "api.recipeLimit",
  "Chưa cấu hình khoá AI trên máy chủ.": "api.noAiKeyShort",
  "Nhập tên món ăn cụ thể, tối đa 80 ký tự.": "api.recipeName",
  "Đây không giống tên món ăn. Thử nhập tên món cụ thể hơn.": "api.recipeNotFood",
  "AI trả về kết quả không đọc được. Thử lại sau ít phút.": "api.recipeAiBad",
  "Chưa đăng nhập.": "api.auth",
  "Hôm nay bạn đã hết lượt chat với PT. Thử lại vào ngày mai.": "api.chatLimit",
  "Dữ liệu không đúng định dạng.": "api.badFormat",
  "Dữ liệu gửi lên không đúng định dạng JSON.": "api.badJson",
  "Thiếu người nhận.": "api.missingRecipient",
  "Dữ liệu không đầy đủ.": "api.missingFields",
  "Không tìm thấy lời mời này.": "api.inviteNotFound",
  "Không cập nhật được lời mời.": "api.respondFail",
  "Không gửi được lời mời.": "api.sendFail",
  "Không tải được dữ liệu.": "api.loadFail",
  "Không lưu được hồ sơ.": "api.saveFail",
  "Không thể mời chính mình.": "api.self",
  "Bật tìm bạn tập trước khi gửi lời mời.": "api.needOptIn",
  "Người này hiện không phù hợp để ghép.": "api.notMatch",
  "Hai bạn đã là bạn tập.": "api.already",
  "Bạn đã gửi lời mời rồi.": "api.pending",
  "Tính năng chụp ảnh đang tạm tắt. Bạn vẫn có thể nhập món bằng tay.": "api.photoOff",
  "Đăng nhập để dùng chụp ảnh tính calo. Bạn vẫn có thể nhập món bằng tay.": "api.photoLogin",
  "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Trên Vercel: Settings → Environment Variables, thêm GEMINI_API_KEY. Khi chạy local: tạo file .env.local (xem .env.example).": "api.noAiKey",
  "Thiếu ảnh món ăn.": "api.noImage",
  "Ảnh quá lớn. Hãy thử ảnh khác hoặc chụp gần hơn.": "api.tooLarge",
  "Chỉ nhận ảnh JPEG, PNG hoặc WebP.": "api.badMime",
  "Không gọi được dịch vụ AI. Thử lại sau ít phút.": "api.aiDown",
  "AI trả về kết quả không đọc được. Thử lại với ảnh rõ hơn.": "api.aiBad",
  "Kết quả AI không hợp lệ.": "api.aiInvalid",
  "Thiếu tên món hợp lệ.": "api.noDish",
  "Có thành phần thiếu tên.": "api.noIngredientName",
  "Mức độ tự tin không hợp lệ.": "api.badConfidence",
};

/** Khoá dịch của một thông báo lỗi từ máy chủ, hoặc null nếu chưa có trong bảng. */
export function apiMessageKey(message: string): MessageKey | null {
  return API_MESSAGE_KEY[message] ?? null;
}

/** Thông báo lỗi hiển thị cho người dùng: đã dịch nếu có khoá, còn lại giữ nguyên. */
export function translateApiMessage(message: string, t: (key: MessageKey) => string): string {
  const key = apiMessageKey(message);
  return key ? t(key) : message;
}

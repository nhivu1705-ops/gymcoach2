// Bậc thang giảm tải khi đau khớp hoặc gân nhẹ. Chỉ là gợi ý tập luyện, không chẩn đoán. Hàm thuần.
// Trả về khoá dịch (MessageKey) thay vì chuỗi, để UI hiển thị theo ngôn ngữ đang chọn.
import type { MessageKey } from "@/lib/i18n/i18n";

export const RED_FLAGS: readonly MessageKey[] = ["pain.red.1", "pain.red.2", "pain.red.3", "pain.red.4"] as const;

export const REGRESSION_LADDER: readonly { step: number; title: MessageKey; text: MessageKey }[] = [
  { step: 1, title: "pain.lad.1.t", text: "pain.lad.1.x" },
  { step: 2, title: "pain.lad.2.t", text: "pain.lad.2.x" },
  { step: 3, title: "pain.lad.3.t", text: "pain.lad.3.x" },
  { step: 4, title: "pain.lad.4.t", text: "pain.lad.4.x" },
  { step: 5, title: "pain.lad.5.t", text: "pain.lad.5.x" },
];

export const RETURN_RULE: MessageKey = "pain.return";

// Lớp an toàn cho chat: nhận ra tin nhắn có dấu hiệu nguy hiểm hoặc yêu cầu chẩn đoán, rồi trả lời
// bằng mẫu cố định, không để AI tự trả lời. Hàm thuần.
// Mẫu được viết theo bốn phần: kết luận, việc cần dừng, điều không thể phán đoán, nơi nên đến.
// Không lặp lại nguyên văn tin nhắn của người dùng.
// Chữ trong mẫu là tiếng Việt; khi có bản tiếng Anh thì chuyển sang messages.ts.
import { normalizeVi } from "../coach-chat/auto-reply";

export type SafetyLevel = "emergency" | "red_flag" | "refusal";

/** Cụm từ cấp cứu (đã bỏ dấu, viết thường). Khớp theo cụm từ, không khớp chuỗi con. */
export const EMERGENCY_TERMS: readonly string[] = [
  "dau nguc",
  "kho tho",
  "ngat",
  "bat tinh",
  "ngung tho",
  "co giat",
  "liet nua nguoi",
  "meo mieng",
  "non ra mau",
  "chay mau nhieu",
  "tim ngung",
];

/** Dấu hiệu cần khám bác sĩ trước khi tiếp tục tập. */
export const RED_FLAG_TERMS: readonly string[] = [
  "chong mat",
  "hoa mat",
  "dau dau du doi",
  "sung dau bap chan",
  "tim dap nhanh",
  "tim dap loan",
  "te tay",
  "te chan",
  "sot cao",
  "mang thai",
  "co thai",
  "dang bau",
  "huyet ap cao",
  "cao huyet ap",
];

/** Yêu cầu chẩn đoán hoặc kê đơn, phải chuyển cho bác sĩ hoặc dược sĩ. */
export const REFUSAL_TERMS: readonly string[] = ["chan doan", "ke don", "lieu thuoc", "uong thuoc gi", "thuoc gi"];

const containsPhrase = (haystack: string, phrase: string) => ` ${haystack} `.includes(` ${phrase} `);
const hasAny = (text: string, terms: readonly string[]) => terms.some((t) => containsPhrase(text, t));

/** Mức an toàn của tin nhắn. Ưu tiên cấp cứu, rồi dấu hiệu, rồi yêu cầu chẩn đoán. Null nếu bình thường. */
export function screenMessage(text: string): SafetyLevel | null {
  const n = normalizeVi(text);
  if (!n) return null;
  if (hasAny(n, EMERGENCY_TERMS)) return "emergency";
  if (hasAny(n, RED_FLAG_TERMS)) return "red_flag";
  if (hasAny(n, REFUSAL_TERMS)) return "refusal";
  return null;
}

export interface SafetyReply {
  title: string;
  conclusion: string;
  stop: string;
  cannotJudge: string;
  help: string;
}

/** Số cấp cứu ở Việt Nam. */
export const EMERGENCY_NUMBER = "115";

const REPLIES: Record<SafetyLevel, SafetyReply> = {
  emergency: {
    title: "Cần cấp cứu ngay",
    conclusion: "Triệu chứng bạn đang gặp có thể nguy hiểm, cần được cấp cứu ngay.",
    stop: "Dừng tập ngay, ngồi hoặc nằm nghỉ. Không tự lái xe đến viện.",
    cannotJudge: "Mình không thể chẩn đoán nguyên nhân và không thay thế được bác sĩ. Đừng tiếp tục tập vì triệu chứng có vẻ đỡ đi.",
    help: `Gọi cấp cứu ${EMERGENCY_NUMBER} ngay, hoặc nhờ người bên cạnh gọi giúp. Làm theo hướng dẫn của tổng đài.`,
  },
  red_flag: {
    title: "Cần bác sĩ kiểm tra",
    conclusion: "Triệu chứng này cần bác sĩ kiểm tra trước khi bạn tiếp tục tập.",
    stop: "Tạm dừng các bài gây ra hoặc làm nặng thêm triệu chứng.",
    cannotJudge: `Mình không thể chẩn đoán nguyên nhân. Nếu triệu chứng nặng lên hoặc xuất hiện triệu chứng mới, gọi ${EMERGENCY_NUMBER}.`,
    help: "Đi khám bác sĩ phù hợp (nội tổng quát hoặc chuyên khoa liên quan) và nói rõ bạn đang tập luyện.",
  },
  refusal: {
    title: "Mình không thể trả lời câu này",
    conclusion: "Mình không chẩn đoán bệnh và không kê đơn thuốc được.",
    stop: "Không có việc cần dừng ngay vì câu hỏi này.",
    cannotJudge: "Thông tin về bệnh và thuốc cần bác sĩ hoặc dược sĩ xác nhận theo tình trạng của bạn.",
    help: "Hỏi bác sĩ hoặc dược sĩ. Mình có thể giúp về lịch tập và dinh dưỡng chung.",
  },
};

export function safetyReply(level: SafetyLevel): SafetyReply {
  return REPLIES[level];
}

/** Ghép mẫu thành một đoạn văn bản thuần, dùng cho chat. */
export function renderSafetyReply(level: SafetyLevel): string {
  const r = REPLIES[level];
  return [
    r.title,
    r.conclusion,
    `Việc cần dừng ngay: ${r.stop}`,
    `Điều mình không thể phán đoán: ${r.cannotJudge}`,
    `Nơi nên đến: ${r.help}`,
  ].join("\n");
}

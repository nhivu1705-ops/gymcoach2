// Lời nhắc sửa form tức thời do AI viết trong lúc tập. Hàm thuần: dựng dữ liệu từ số đo thật,
// giới hạn tần suất gọi AI, không đọc đồng hồ. Mọi con số trong câu nhắc đều lấy từ đây, không để AI tự thêm.
import type { Measured } from "@/lib/pose/faultCues";
import { clampSpeech } from "./tip";

export interface LiveCueFacts {
  exercise: string;
  fault: string;
  /** Câu nhắc gốc trong cấu hình bài, dùng làm gợi ý hành động. */
  cue: string;
  joints: string[];
  measured: Measured | null;
  /** Rep thứ mấy trong hiệp (đếm từ 1). */
  repNumber: number;
  /** Các câu AI đã nói trong hiệp, cũ trước mới sau, để không lặp và nối tiếp được. */
  recent: string[];
}

export const LIVE_SYSTEM =
  "Bạn là huấn luyện viên gym tại nhà, đang đứng cạnh người tập và nói chuyện tự nhiên như người thật. " +
  "Chỉ dùng đúng số liệu người dùng đưa vào, không thêm con số nào khác. " +
  "Nói đúng một câu tiếng Việt, không quá 20 từ: gọi tên bộ phận đang sai rồi nói cách sửa ngay ở rep này. " +
  "Giọng văn gần gũi, ví dụ: 'Đầu gối đang chụm vào trong, đẩy gối ra theo hướng ngón chân.' " +
  "hoặc 'Lưng hơi cúi rồi, ngực ưỡn lên một chút nhé.' " +
  "Nếu có danh sách câu đã nói, đừng nhắc lại y nguyên và đừng lặp cùng một ý; nếu lỗi vẫn còn thì nói khác đi một chút. " +
  "Không lặp nguyên văn câu gợi ý gốc, không chẩn đoán y khoa, không dùng dấu ngoặc hay gạch đầu dòng.";

/** Số đo cho AI đọc: giữ một chữ số thập phân, ghi rõ chiều vượt ngưỡng để AI không đảo chiều. */
function measuredLine(m: Measured): string {
  const dir = m.when === "above" ? "vượt ngưỡng" : "thấp hơn ngưỡng";
  return `Số đo: ${m.value} ${m.unit} (${dir} ${m.limit} ${m.unit})`;
}

export function buildLiveInput(f: LiveCueFacts): string {
  const lines = [
    `Bài: ${f.exercise}`,
    `Rep thứ: ${f.repNumber}`,
    `Lỗi: ${f.fault}`,
    `Gợi ý gốc: ${f.cue}`,
  ];
  if (f.joints.length > 0) lines.push(`Bộ phận: ${f.joints.join(", ")}`);
  lines.push(f.measured ? measuredLine(f.measured) : "Không có số đo cụ thể");
  if (f.recent.length > 0) {
    lines.push("Các câu đã nói trong hiệp (cũ trước mới sau):");
    for (const r of f.recent) lines.push(`- ${r}`);
  }
  return lines.join("\n");
}

/** Mỗi lỗi chỉ hỏi AI lại sau khoảng này, để không gọi liên tục khi người tập giữ nguyên tư thế sai. */
export const LIVE_MIN_GAP_MS = 4000;
/** Quá thời gian này thì bỏ lời AI và đọc câu có sẵn, vì rep đã qua. */
export const LIVE_TIMEOUT_MS = 2500;

export function shouldAskLive(lastAskAt: number | undefined, now: number): boolean {
  return lastAskAt === undefined || now - lastAskAt >= LIVE_MIN_GAP_MS;
}

/** Câu AI trả về sau khi cắt gọn, để đọc bằng TTS mà không bị dở giữa chừng. */
export function liveSpeech(raw: string): string {
  return clampSpeech(raw, 160);
}

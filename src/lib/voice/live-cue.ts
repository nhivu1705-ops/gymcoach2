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
}

export const LIVE_SYSTEM =
  "Bạn là huấn luyện viên gym tại nhà, nói chuyện thân thiện và trực tiếp như đang đứng cạnh người tập. " +
  "Chỉ dùng đúng số liệu người dùng đưa vào, không thêm con số nào khác. " +
  "Nói một câu tiếng Việt ngắn, không quá 20 từ: chỉ ra đúng bộ phận đang sai và cách sửa ngay trong rep này. " +
  "Không lặp nguyên văn câu gợi ý, không chẩn đoán y khoa.";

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

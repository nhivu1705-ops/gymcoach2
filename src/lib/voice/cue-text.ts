// Chọn câu sẽ đọc cho một lỗi: ưu tiên câu sinh sẵn trong ngân hàng, không có thì dùng câu gốc của bài.
// turn là số lần đã làm (số rep hoặc số giây giữ), dùng để đổi câu giữa các lần nhắc cùng một lỗi.
import { isCueBank, pickCue, type CueBank } from "@/lib/pose/cue-bank";

export function spokenCue(bank: CueBank | null, exercise: string, fault: string, fallback: string, turn: number): string {
  if (!bank) return fallback;
  return pickCue(bank, exercise, fault, fallback, turn);
}

/** Đọc ngân hàng từ dữ liệu đã import. Dữ liệu hỏng thì trả null để app dùng câu gốc, không làm vỡ màn tập. */
export function loadCueBank(raw: unknown): CueBank | null {
  return isCueBank(raw) ? raw : null;
}

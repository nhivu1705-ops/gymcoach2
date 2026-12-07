// Nội dung nhận xét sau hiệp: dựng dữ liệu đưa cho AI và giới hạn độ dài câu đọc.
// Chỉ dùng số liệu của hiệp vừa tập, không cho AI tự thêm con số nào.

export interface SetTipFacts {
  exercise: string;
  unit: "rep" | "giây";
  validReps: number;
  totalAttempts: number;
  feeling: "nhẹ" | "vừa sức" | "nặng" | null;
  topFault: string | null;
}

/** Giới hạn của TTS là 300 ký tự, nên câu nhận xét phải cắt trước mốc này. */
export const SPEECH_MAX_CHARS = 300;

export const TIP_SYSTEM =
  "Bạn là huấn luyện viên gym tại nhà. Chỉ dùng đúng số liệu người dùng đưa vào. " +
  "Viết 1–2 câu tiếng Việt ngắn, nhận xét hiệp vừa tập và đưa một lời nhắc sửa form cụ thể. " +
  "Không chẩn đoán y khoa, không đưa con số mới.";

export function buildTipInput(f: SetTipFacts): string {
  const lines = [
    `Bài: ${f.exercise}`,
    `Số ${f.unit} chuẩn: ${f.validReps} trên ${f.totalAttempts} lần thực hiện`,
  ];
  if (f.feeling) lines.push(`Cảm nhận: ${f.feeling}`);
  lines.push(f.topFault ? `Lỗi hay gặp nhất: ${f.topFault}` : "Không có lỗi nổi bật");
  return lines.join("\n");
}

/** Cắt câu về dưới giới hạn, ưu tiên điểm kết thúc câu gần nhất để không đọc dở một từ. */
export function clampSpeech(text: string, max = SPEECH_MAX_CHARS): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const end = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("!"), cut.lastIndexOf("?"));
  return end > 0 ? cut.slice(0, end + 1) : cut.trimEnd();
}

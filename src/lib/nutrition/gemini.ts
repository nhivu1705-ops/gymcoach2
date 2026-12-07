// Lớp phân tích ảnh món ăn. Không import SDK ở đây, nên test được bằng mock.
import { foodPrompt, RESPONSE_JSON_SCHEMA, validateAnalysis, type FoodAnalysis } from "./food";

export interface ModelClient {
  /** Gửi ảnh + prompt, trả về chuỗi JSON thô do model sinh ra. */
  generate(input: { model: string; prompt: string; schema: unknown; imageBase64: string; mimeType: string }): Promise<string>;
}

export const MODEL_ID = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"] as const;
// Ảnh đã nén ở trình duyệt khoảng vài trăm KB; giới hạn này chặn yêu cầu quá lớn
const MAX_BASE64_CHARS = 2_500_000;

export type AnalyzeResult =
  | { ok: true; value: FoodAnalysis }
  | { ok: false; status: 400 | 413 | 415 | 422 | 502; error: string };

export async function analyzeFoodImage(
  client: ModelClient,
  input: { imageBase64: unknown; mimeType: unknown; lang?: unknown },
): Promise<AnalyzeResult> {
  if (typeof input.imageBase64 !== "string" || input.imageBase64.length === 0) {
    return { ok: false, status: 400, error: "Thiếu ảnh món ăn." };
  }
  if (input.imageBase64.length > MAX_BASE64_CHARS) {
    return { ok: false, status: 413, error: "Ảnh quá lớn. Hãy thử ảnh khác hoặc chụp gần hơn." };
  }
  if (!ALLOWED_MIME.includes(input.mimeType as (typeof ALLOWED_MIME)[number])) {
    return { ok: false, status: 415, error: "Chỉ nhận ảnh JPEG, PNG hoặc WebP." };
  }

  let text: string;
  try {
    text = await client.generate({
      model: MODEL_ID,
      prompt: foodPrompt(input.lang === "en" ? "en" : "vi"),
      schema: RESPONSE_JSON_SCHEMA,
      imageBase64: input.imageBase64,
      mimeType: input.mimeType as string,
    });
  } catch {
    return { ok: false, status: 502, error: "Không gọi được dịch vụ AI. Thử lại sau ít phút." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: 502, error: "AI trả về kết quả không đọc được. Thử lại với ảnh rõ hơn." };
  }

  const checked = validateAnalysis(parsed);
  if (!checked.ok) return { ok: false, status: 422, error: checked.errors[0] ?? "Kết quả AI không hợp lệ." };
  return { ok: true, value: checked.value };
}

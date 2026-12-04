// Gọi Gemini để trả lời hội thoại. Chỉ dùng trên máy chủ (route handler), khoá API không xuống trình duyệt.
import { GoogleGenAI } from "@google/genai";
import type { ChatMessage } from "./context";

/** Model mặc định. Đổi trên Vercel bằng GEMINI_MODEL nếu Google đổi tên model. */
export const DEFAULT_GEMINI_MODEL = "gemini-flash-lite-latest";
export const CHAT_MODEL = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

/** Hết thời gian chờ để người dùng không phải nhìn "Đang trả lời…" vô hạn. Đơn vị mili giây. */
export const GEMINI_TIMEOUT_MS = 25_000;

/** Model dự phòng, thử khi model chính lỗi tạm thời. Tên alias do SDK liệt kê là hợp lệ. */
export const FALLBACK_MODELS = ["gemini-3-flash-preview"] as const;

/** Thứ tự thử model: model chính trước, rồi các model dự phòng, không trùng. */
export function modelCandidates(primary: string = CHAT_MODEL): string[] {
  return [...new Set([primary, ...FALLBACK_MODELS])];
}

/** Lỗi nào thì đáng thử model khác: model không có, hết quota, máy chủ lỗi hoặc quá giờ. Lỗi key thì không. */
export function shouldTryNextModel(err: unknown): boolean {
  const e = err as { status?: number; message?: string } | null;
  const status = typeof e?.status === "number" ? e.status : null;
  const text = (e?.message ?? "").toLowerCase();
  if (text.includes("timeout") || text.includes("timed out") || text.includes("aborted")) return true;
  return status === 404 || status === 429 || (status !== null && status >= 500);
}

export interface TextClient {
  reply(input: { system: string; messages: ChatMessage[] }): Promise<string>;
}

export function createTextClient(apiKey: string): TextClient {
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: GEMINI_TIMEOUT_MS } });
  return {
    async reply({ system, messages }) {
      const contents = messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.text }] }));
      let lastErr: unknown = null;
      for (const model of modelCandidates()) {
        try {
          const res = await ai.models.generateContent({
            model,
            contents,
            config: { systemInstruction: system, temperature: 0.6, maxOutputTokens: 900 },
          });
          return res.text ?? "";
        } catch (err) {
          lastErr = err;
          // Lỗi key hoặc lỗi không liên quan model thì dừng ngay, thử model khác cũng vô ích
          if (!shouldTryNextModel(err)) throw err;
          console.error("gemini-model-failed", model, (err as { status?: number })?.status ?? "network");
        }
      }
      throw lastErr;
    },
  };
}

/** Đổi lỗi gọi Gemini thành lời nhắc tiếng Việt. Không bao giờ in khoá API. */
export function geminiErrorMessage(err: unknown): { message: string; status: number | null } {
  const e = err as { status?: number; message?: string } | null;
  const status = typeof e?.status === "number" ? e.status : null;
  const text = (e?.message ?? "").toLowerCase();
  if (status === 400 && text.includes("api key")) return { message: "Khoá GEMINI_API_KEY không hợp lệ. Tạo khoá mới ở Google AI Studio rồi cập nhật trên Vercel.", status };
  if (status === 401 || status === 403) return { message: "Google từ chối khoá GEMINI_API_KEY (sai, hết hạn, hoặc chưa bật Gemini API cho khoá này).", status };
  if (text.includes("timeout") || text.includes("timed out") || text.includes("aborted")) return { message: "AI trả lời quá lâu. Thử lại sau ít phút.", status };
  if (status === 404) return { message: `Model ${CHAT_MODEL} không còn khả dụng. Đặt GEMINI_MODEL trên Vercel thành tên model mới rồi Redeploy.`, status };
  if (status === 429) return { message: "Đã hết lượt dùng Gemini miễn phí trong ngày hoặc đang quá tải. Thử lại sau.", status };
  if (status !== null && status >= 500) return { message: "Máy chủ Gemini đang lỗi tạm thời. Thử lại sau ít phút.", status };
  return { message: "Vercel không gọi được tới Gemini (mạng hoặc vùng bị chặn). Xem Runtime Logs để biết chi tiết.", status };
}

export interface ModelCheck {
  model: string;
  ok: boolean;
  status: number | null;
  message: string;
}

/** Gọi thử một model bằng câu rất ngắn để xem key và model có dùng được không. Dùng cho admin, không dùng cho người dùng. */
export async function checkModel(apiKey: string, model: string): Promise<ModelCheck> {
  try {
    const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: GEMINI_TIMEOUT_MS } });
    await ai.models.generateContent({ model, contents: "Trả lời đúng một từ: ok", config: { maxOutputTokens: 10 } });
    return { model, ok: true, status: 200, message: "Hoạt động bình thường." };
  } catch (err) {
    const info = geminiErrorMessage(err);
    return { model, ok: false, status: info.status, message: info.message };
  }
}

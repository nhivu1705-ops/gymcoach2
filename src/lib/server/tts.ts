// Đọc văn bản bằng Gemini TTS. Chỉ chạy trên máy chủ: khoá API không xuống trình duyệt.
import { GoogleGenAI, Modality } from "@google/genai";
import { pcmToWav } from "../voice/wav";

export const TTS_MODEL = process.env.GEMINI_TTS_MODEL?.trim() || "gemini-3.1-flash-tts-preview";
/** Giọng dựng sẵn của Gemini. Chất lượng tiếng Việt cần nghe thử trên máy thật trước khi chốt. */
export const TTS_VOICE = "Kore";
const TTS_TIMEOUT_MS = 20_000;

export async function synthesizeSpeech(apiKey: string, text: string): Promise<Uint8Array> {
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: TTS_TIMEOUT_MS } });
  const res = await ai.models.generateContent({
    model: TTS_MODEL,
    contents: [{ role: "user", parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: TTS_VOICE } } },
    },
  });
  const data = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
  if (!data) throw new Error("tts-empty");
  return pcmToWav(new Uint8Array(Buffer.from(data, "base64")));
}

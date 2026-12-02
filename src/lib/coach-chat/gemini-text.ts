// Gọi Gemini để trả lời hội thoại. Chỉ dùng trên máy chủ (route handler), khoá API không xuống trình duyệt.
import { GoogleGenAI } from "@google/genai";
import type { ChatMessage } from "./context";

export const CHAT_MODEL = "gemini-2.5-flash";

export interface TextClient {
  reply(input: { system: string; messages: ChatMessage[] }): Promise<string>;
}

export function createTextClient(apiKey: string): TextClient {
  const ai = new GoogleGenAI({ apiKey });
  return {
    async reply({ system, messages }) {
      const res = await ai.models.generateContent({
        model: CHAT_MODEL,
        contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.text }] })),
        config: { systemInstruction: system, temperature: 0.6, maxOutputTokens: 700 },
      });
      return res.text ?? "";
    },
  };
}

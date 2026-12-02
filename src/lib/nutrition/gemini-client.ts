// Cài đặt ModelClient bằng Google GenAI SDK. Chỉ dùng trên máy chủ (route handler), không đưa xuống trình duyệt.
import { GoogleGenAI } from "@google/genai";
import type { ModelClient } from "./gemini";

export function createGeminiClient(apiKey: string): ModelClient {
  const ai = new GoogleGenAI({ apiKey });
  return {
    async generate({ model, prompt, schema, imageBase64, mimeType }) {
      const res = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [{ inlineData: { mimeType, data: imageBase64 } }, { text: prompt }],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: schema as Record<string, unknown>,
          temperature: 0.2,
        },
      });
      return res.text ?? "";
    },
  };
}

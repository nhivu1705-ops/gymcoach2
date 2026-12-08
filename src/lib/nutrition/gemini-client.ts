// Cài đặt ModelClient bằng Google GenAI SDK. Chỉ dùng trên máy chủ (route handler), không đưa xuống trình duyệt.
import { GoogleGenAI } from "@google/genai";
import type { ModelClient } from "./gemini";
import type { TextModelClient } from "./dish-recipe";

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

// Phiên bản chỉ gửi chữ (không ảnh) cho công thức món ăn. Dùng chung khoá API phía máy chủ.
export function createGeminiTextClient(apiKey: string): TextModelClient {
  const ai = new GoogleGenAI({ apiKey });
  return {
    async generate({ model, prompt, schema }) {
      const res = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: schema as Record<string, unknown>,
          temperature: 0.3,
        },
      });
      return res.text ?? "";
    },
  };
}

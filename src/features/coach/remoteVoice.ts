"use client";

// Phát giọng đọc do Gemini tạo (qua /api/coach-voice). Cache theo nội dung để một câu không gọi lại hai lần.
// Lỗi thì trả false để nơi gọi quay về giọng có sẵn của trình duyệt.
const cache = new Map<string, string>();
let current: HTMLAudioElement | null = null;

export async function speakAi(text: string): Promise<boolean> {
  try {
    let url = cache.get(text);
    if (!url) {
      const res = await fetch("/api/coach-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) return false;
      url = URL.createObjectURL(await res.blob());
      cache.set(text, url);
    }
    current?.pause();
    current = new Audio(url);
    await current.play();
    return true;
  } catch {
    return false;
  }
}

/** Lấy nhận xét hiệp vừa tập từ AI. Trả null nếu không có, để app vẫn chạy bình thường. */
export async function fetchSetTip(facts: unknown): Promise<string | null> {
  try {
    const res = await fetch("/api/coach-tip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ facts }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { text?: unknown };
    return typeof data.text === "string" && data.text.trim() ? data.text : null;
  } catch {
    return null;
  }
}

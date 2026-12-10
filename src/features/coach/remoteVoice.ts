"use client";

// Phát giọng đọc do Gemini tạo (qua /api/coach-voice). Cache theo nội dung để một câu không gọi lại hai lần.
// Lỗi thì trả false để nơi gọi quay về giọng có sẵn của trình duyệt.
const cache = new Map<string, string>();
let current: HTMLAudioElement | null = null;

async function audioFor(text: string): Promise<string | null> {
  let url = cache.get(text);
  if (url) return url;
  const res = await fetch("/api/coach-voice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) return null;
  url = URL.createObjectURL(await res.blob());
  cache.set(text, url);
  return url;
}

/** Phát câu và trả về ngay khi bắt đầu đọc. Dùng cho lời nghỉ, không cần chờ đọc xong. */
export async function speakAi(text: string): Promise<boolean> {
  try {
    const url = await audioFor(text);
    if (!url) return false;
    current?.pause();
    current = new Audio(url);
    await current.play();
    return true;
  } catch {
    return false;
  }
}

/**
 * Phát câu và chờ đọc xong, để hàng đợi biết khi nào phát câu tiếp theo.
 * Quá thời gian thì coi như xong, tránh kẹt hàng đợi nếu sự kiện kết thúc không đến.
 */
export async function playAi(text: string, maxMs = 12000): Promise<boolean> {
  try {
    const url = await audioFor(text);
    if (!url) return false;
    current?.pause();
    const audio = new Audio(url);
    current = audio;
    await new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer);
        audio.removeEventListener("ended", done);
        audio.removeEventListener("error", done);
        audio.removeEventListener("pause", done);
        resolve();
      };
      const timer = setTimeout(done, maxMs);
      audio.addEventListener("ended", done);
      audio.addEventListener("error", done);
      // Lệnh ngắt gọi pause(): cũng phải coi là xong, không thì hàng đợi chờ hết thời gian
      audio.addEventListener("pause", done);
      audio.play().catch(done);
    });
    return true;
  } catch {
    return false;
  }
}

/** Dừng câu đang đọc, dùng khi có lệnh ngắt. */
export function stopAi(): void {
  current?.pause();
  current = null;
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

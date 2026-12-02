"use client";

// Đọc tiếng Việt bằng Web Speech API. Nếu trình duyệt không hỗ trợ thì im lặng, không báo lỗi.
export function speakVi(text: string, opts: { interrupt?: boolean } = {}) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (opts.interrupt) synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "vi-VN";
    u.rate = 1.05;
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("vi"));
    if (voice) u.voice = voice;
    synth.speak(u);
  } catch {
    /* bỏ qua: giọng nói chỉ là tiện ích */
  }
}

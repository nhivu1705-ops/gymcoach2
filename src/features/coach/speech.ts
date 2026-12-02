"use client";

// Đọc tiếng Việt bằng Web Speech API. Nếu trình duyệt không hỗ trợ thì im lặng, không báo lỗi.

/**
 * Mở khoá giọng nói. iPhone Safari và Chrome Android chỉ cho đọc sau một lần chạm của người dùng,
 * nên gọi hàm này trong trình xử lý click (bắt đầu tập, bật tiếng). Đọc một câu rỗng với âm lượng 0.
 */
export function unlockSpeech() {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    // Nạp sớm danh sách giọng để lần đọc đầu tiên đã có giọng tiếng Việt
    synth.getVoices();
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    u.lang = "vi-VN";
    synth.speak(u);
    synth.resume();
  } catch {
    /* bỏ qua: giọng nói chỉ là tiện ích */
  }
}

export function speakVi(text: string, opts: { interrupt?: boolean } = {}) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (opts.interrupt) synth.cancel();
    // Trình duyệt có thể để hàng đợi ở trạng thái tạm dừng sau khi huỷ, phải tiếp tục thì mới đọc
    if (synth.paused) synth.resume();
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

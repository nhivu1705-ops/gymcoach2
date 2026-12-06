"use client";

import { DEFAULT_VOICE_PREF, isVoicePref, VOICE_PREF_KEY, type VoicePref } from "@/lib/voice/prefs";

// Đọc tiếng Việt bằng Web Speech API. Nếu trình duyệt không hỗ trợ thì im lặng, không báo lỗi.

/** Tuỳ chọn giọng người dùng đã chọn. Lỗi đọc bộ nhớ thì dùng mặc định. */
export function readVoicePref(): VoicePref {
  try {
    const raw = globalThis.localStorage?.getItem(VOICE_PREF_KEY);
    if (!raw) return DEFAULT_VOICE_PREF;
    const parsed: unknown = JSON.parse(raw);
    return isVoicePref(parsed) ? parsed : DEFAULT_VOICE_PREF;
  } catch {
    return DEFAULT_VOICE_PREF;
  }
}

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

/**
 * Máy có giọng tiếng Việt không. Null khi chưa nạp xong danh sách giọng hoặc trình duyệt không có Web Speech.
 * Không có giọng tiếng Việt thì không đọc, vì giọng khác sẽ đọc tiếng Việt thành chuỗi vô nghĩa.
 */
export function vietnameseVoiceAvailable(): boolean | null {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return null;
    return voices.some((v) => v.lang.toLowerCase().startsWith("vi"));
  } catch {
    return null;
  }
}

/** Đăng ký khi danh sách giọng thay đổi (trình duyệt nạp giọng bất đồng bộ). */
export function subscribeVoices(onChange: () => void): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", onChange);
}

export function speakVi(text: string, opts: { interrupt?: boolean } = {}) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (vietnameseVoiceAvailable() === false) return;
    if (opts.interrupt) synth.cancel();
    // Trình duyệt có thể để hàng đợi ở trạng thái tạm dừng sau khi huỷ, phải tiếp tục thì mới đọc
    if (synth.paused) synth.resume();
    const pref = readVoicePref();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "vi-VN";
    u.pitch = pref.pitch;
    u.rate = pref.rate;
    const voices = synth.getVoices();
    const chosen = pref.voiceName ? voices.find((v) => v.name === pref.voiceName) : undefined;
    const voice = chosen ?? voices.find((v) => v.lang.toLowerCase().startsWith("vi"));
    if (voice) u.voice = voice;
    synth.speak(u);
  } catch {
    /* bỏ qua: giọng nói chỉ là tiện ích */
  }
}

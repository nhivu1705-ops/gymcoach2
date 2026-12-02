"use client";

import { planFor, type SfxKind } from "@/lib/audio/sfx-plan";

// Web Audio API thuần, không tải file âm thanh ngoài. AudioContext chỉ mở sau thao tác của người dùng.
let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  return ctx;
}

/** Gọi trong lúc người dùng bấm nút (ví dụ "Bắt đầu tập") để trình duyệt cho phép phát âm. */
export function unlockSfx(): void {
  try {
    const c = getContext();
    if (c && c.state === "suspended") void c.resume();
  } catch {
    /* trình duyệt không hỗ trợ: bỏ qua */
  }
}

export function playSfx(kind: SfxKind): void {
  try {
    const c = getContext();
    if (!c) return;
    if (c.state === "suspended") void c.resume();
    const t0 = c.currentTime + 0.01;
    for (const tone of planFor(kind)) {
      const start = t0 + tone.start;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = tone.type;
      osc.frequency.value = tone.freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(tone.gain, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(start);
      osc.stop(start + tone.dur + 0.02);
    }
  } catch {
    /* âm thanh chỉ là tiện ích, lỗi không được làm hỏng buổi tập */
  }
}

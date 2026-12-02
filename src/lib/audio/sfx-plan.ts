// Thiết kế âm thanh dưới dạng dữ liệu (tần số, độ dài, dạng sóng). Hàm thuần, test được.
// Bản phát âm thật nằm ở features/coach/sfx.ts.
export type SfxKind = "beep" | "repSuccess" | "formWarning" | "restDone";

export interface Tone {
  /** Tần số Hz. */
  freq: number;
  /** Bắt đầu sau bao nhiêu giây kể từ lúc phát. */
  start: number;
  /** Độ dài (giây). */
  dur: number;
  type: OscillatorType;
  /** Âm lượng 0..1. */
  gain: number;
}

export function planFor(kind: SfxKind): Tone[] {
  switch (kind) {
    case "beep":
      // Bíp ngắn, sáng cho đếm ngược 3-2-1
      return [{ freq: 880, start: 0, dur: 0.12, type: "square", gain: 0.25 }];
    case "repSuccess":
      // Ting giòn: hai nốt đi lên nhanh
      return [
        { freq: 1320, start: 0, dur: 0.14, type: "sine", gain: 0.35 },
        { freq: 1760, start: 0.07, dur: 0.18, type: "sine", gain: 0.25 },
      ];
    case "formWarning":
      // Trầm nhẹ, không gắt
      return [{ freq: 196, start: 0, dur: 0.28, type: "triangle", gain: 0.3 }];
    case "restDone":
      // Chuông đôi báo hết giờ nghỉ
      return [
        { freq: 988, start: 0, dur: 0.2, type: "sine", gain: 0.35 },
        { freq: 988, start: 0.3, dur: 0.2, type: "sine", gain: 0.35 },
      ];
  }
}

/** Có được phát lại âm này không, theo khoảng nghỉ tối thiểu giữa hai lần. */
export function shouldPlayAgain(lastAt: number | null, now: number, cooldownMs: number): boolean {
  return lastAt === null || now - lastAt >= cooldownMs;
}

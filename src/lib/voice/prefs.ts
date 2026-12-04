// Tuỳ chọn giọng đọc: giọng có sẵn trên máy, cao độ và tốc độ. Hàm thuần.

export const VOICE_PREF_KEY = "gymcoach.voicepref.v1";

export type VoicePreset = "female" | "male" | "custom";

export interface VoicePref {
  /** Tên giọng trình duyệt, rỗng nghĩa là để trình duyệt chọn giọng tiếng Việt. */
  voiceName: string;
  preset: VoicePreset;
  pitch: number;
  rate: number;
}

export const DEFAULT_VOICE_PREF: VoicePref = { voiceName: "", preset: "female", pitch: 1.15, rate: 1.05 };

/** Cao độ gợi ý: giọng nữ thường cao hơn, giọng nam trầm hơn. Trình duyệt không cho biết giới tính giọng nên đây chỉ là chỉnh cao độ. */
export const PRESET_PITCH: Record<Exclude<VoicePreset, "custom">, number> = { female: 1.15, male: 0.85 };

export const clampPitch = (n: number) => Math.min(1.5, Math.max(0.5, Math.round(n * 100) / 100));
export const clampRate = (n: number) => Math.min(1.5, Math.max(0.7, Math.round(n * 100) / 100));

export function isVoicePref(v: unknown): v is VoicePref {
  if (typeof v !== "object" || v === null) return false;
  const p = v as Record<string, unknown>;
  return (
    typeof p.voiceName === "string" &&
    p.voiceName.length <= 120 &&
    ["female", "male", "custom"].includes(p.preset as string) &&
    typeof p.pitch === "number" &&
    p.pitch >= 0.5 &&
    p.pitch <= 1.5 &&
    typeof p.rate === "number" &&
    p.rate >= 0.7 &&
    p.rate <= 1.5
  );
}

/** Chọn kiểu nữ/nam: đổi cao độ theo kiểu, giữ nguyên giọng và tốc độ. */
export function withPreset(pref: VoicePref, preset: Exclude<VoicePreset, "custom">): VoicePref {
  return { ...pref, preset, pitch: PRESET_PITCH[preset] };
}

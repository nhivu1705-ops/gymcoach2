"use client";

import { useEffect, useState } from "react";
import { useStoredValue } from "@/hooks/useStoredValue";
import { Card } from "@/components/ui/Card";
import { speakVi } from "@/features/coach/speech";
import { clampPitch, clampRate, DEFAULT_VOICE_PREF, isVoicePref, VOICE_PREF_KEY, withPreset, type VoicePref } from "@/lib/voice/prefs";
import { writeJSON } from "@/lib/storage";

// Chọn giọng đọc: giọng có sẵn trên máy, kiểu nữ hoặc nam (chỉnh cao độ), tốc độ. Nghe thử ngay.
const isPrefOrDefault = (v: unknown): v is VoicePref => isVoicePref(v);

export function VoiceSettingsCard() {
  const [pref, setPref] = useStoredValue<VoicePref>(VOICE_PREF_KEY, isPrefOrDefault, DEFAULT_VOICE_PREF);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("vi")));
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);

  const save = (next: VoicePref) => {
    setPref(next);
    writeJSON(VOICE_PREF_KEY, next);
  };

  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Giọng nói</div>
        <p className="mt-1 text-sm text-muted">Chọn giọng đọc khi tập. Trình duyệt không cho biết giới tính của từng giọng, nên bạn chọn giọng hoặc chỉnh cao độ theo ý thích.</p>
      </div>
      {!supported && <p className="text-sm text-warn">Trình duyệt này không hỗ trợ đọc giọng nói.</p>}

      <div role="radiogroup" aria-label="Kiểu giọng" className="grid grid-cols-2 gap-2">
        {(["female", "male"] as const).map((p) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={pref.preset === p}
            onClick={() => save(withPreset(pref, p))}
            className={`rounded-xl border px-3 py-3 text-sm font-bold ${pref.preset === p ? "border-text bg-text text-bg" : "border-white/10 text-muted hover:text-text"}`}
          >
            {p === "female" ? "Giọng nữ (cao)" : "Giọng nam (trầm)"}
          </button>
        ))}
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Giọng có sẵn trên máy
        <select
          value={pref.voiceName}
          onChange={(e) => save({ ...pref, voiceName: e.target.value })}
          className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text"
        >
          <option value="">Tự chọn giọng tiếng Việt</option>
          {voices.map((v) => (
            <option key={v.name} value={v.name}>{v.name}</option>
          ))}
        </select>
      </label>
      {voices.length === 0 && supported && <p className="text-xs text-muted">Máy này chưa có giọng tiếng Việt, trình duyệt sẽ dùng giọng mặc định.</p>}

      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        <span className="flex justify-between">Cao độ <span className="text-muted">{pref.pitch.toFixed(2)}</span></span>
        <input type="range" min={0.5} max={1.5} step={0.05} value={pref.pitch} onChange={(e) => save({ ...pref, preset: "custom", pitch: clampPitch(Number(e.target.value)) })} className="accent-[var(--color-accent)]" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        <span className="flex justify-between">Tốc độ đọc <span className="text-muted">{pref.rate.toFixed(2)}</span></span>
        <input type="range" min={0.7} max={1.5} step={0.05} value={pref.rate} onChange={(e) => save({ ...pref, rate: clampRate(Number(e.target.value)) })} className="accent-[var(--color-accent)]" />
      </label>

      <button type="button" disabled={!supported} onClick={() => speakVi("Xin chào, mình là huấn luyện viên của bạn. Hít vào khi xuống, thở ra khi đứng lên.")} className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40">
        Nghe thử
      </button>
    </Card>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { draftFrom, overrideFor, type Draft, type DefaultExercise } from "@/lib/admin/exercise-tuning";
import { ANGLE_MAX, ANGLE_MIN, COOLDOWN_MAX_MS, COOLDOWN_MIN_MS, DEFAULT_COOLDOWN_MS, FAULT_MAX, FAULT_MIN, type ExerciseTuning, type TuningFile } from "@/lib/pose/tuning";
import { SectionTitle } from "./AdminUI";

interface Payload {
  file: TuningFile;
  defaults: DefaultExercise[];
  kvReady: boolean;
  error?: string;
}

const num = (raw: string) => Number(raw.replace(",", "."));

// Chỉnh ngưỡng góc và bật/tắt từng bài AI. Lưu xong có hiệu lực ở buổi tập kế tiếp, không cần deploy.
export function ExerciseTuningPanel() {
  const [data, setData] = useState<Payload | null>(null);
  const [saved, setSaved] = useState<TuningFile | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [cooldown, setCooldown] = useState(DEFAULT_COOLDOWN_MS);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const reset = (p: Payload) => {
    setData(p);
    setSaved(p.file);
    setCooldown(p.file.cueCooldownMs);
    setDrafts(Object.fromEntries(p.defaults.map((d) => [d.id, draftFrom(d, p.file.exercises[d.id])])));
  };

  useEffect(() => {
    fetch("/api/admin/exercise-tuning", { cache: "no-store" })
      .then((r) => r.json())
      .then((p: Payload) => {
        if (p.error) setErr(p.error);
        else reset(p);
      })
      .catch(() => setErr("Không tải được cấu hình bài tập."));
  }, []);

  if (!data && !err) return <Card>Đang tải…</Card>;
  if (!data || !saved) return <Card><p className="text-sm text-danger">{err}</p></Card>;

  // Gửi toàn bộ cấu hình, thay đổi một bài bằng cách đổi phần của bài đó
  const send = async (label: string, nextExercises: Record<string, ExerciseTuning>, nextCooldown: number) => {
    setBusy(label);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/exercise-tuning", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cueCooldownMs: nextCooldown, exercises: nextExercises }),
      });
      const d = (await res.json()) as { file?: TuningFile; error?: string };
      if (!res.ok || !d.file) {
        setErr(d.error ?? "Không lưu được.");
        return false;
      }
      reset({ ...data, file: d.file });
      setMsg("Đã lưu. Buổi tập mới sẽ dùng cấu hình này.");
      return true;
    } catch {
      setErr("Không kết nối được tới máy chủ.");
      return false;
    } finally {
      setBusy(null);
    }
  };

  const saveOne = (def: DefaultExercise) => {
    const override = overrideFor(def, drafts[def.id]);
    const next = { ...saved.exercises };
    if (override) next[def.id] = override;
    else delete next[def.id];
    void send(def.id, next, saved.cueCooldownMs);
  };

  const restoreOne = (def: DefaultExercise) => {
    if (!window.confirm(`Khôi phục ${def.name} về mặc định trong code?`)) return;
    const next = { ...saved.exercises };
    delete next[def.id];
    void send(def.id, next, saved.cueCooldownMs);
  };

  const setDraft = (id: string, patch: Partial<Draft>) => setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }));

  return (
    <div className="flex flex-col gap-5">
      {!data.kvReady && <p className="text-sm text-warn">Chưa kết nối kho dữ liệu nên không lưu được. Thêm Upstash trên Vercel rồi Redeploy.</p>}
      <Card className="flex flex-col gap-3">
        <SectionTitle>Chung</SectionTitle>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold">Cooldown nhắc lỗi bằng giọng nói (ms)</span>
          <span className="text-xs text-muted">Khoảng tối thiểu giữa hai câu nhắc. Mặc định {DEFAULT_COOLDOWN_MS} ms.</span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={COOLDOWN_MIN_MS}
              max={COOLDOWN_MAX_MS}
              value={cooldown}
              onChange={(e) => setCooldown(Number(e.target.value))}
              className="w-32 rounded-xl border border-border bg-surface-2 px-3 py-2 text-text"
            />
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void send("cooldown", saved.exercises, cooldown)}
              className="rounded-full bg-accent px-4 py-2 text-sm font-black text-accent-ink disabled:opacity-40"
            >
              Lưu cooldown
            </button>
          </div>
        </label>
      </Card>

      {msg && <p role="status" className="text-sm text-ok">{msg}</p>}
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}

      <SectionTitle>{data.defaults.length} bài AI</SectionTitle>
      {data.defaults.map((def) => {
        const d = drafts[def.id];
        if (!d) return null;
        const custom = saved.exercises[def.id] !== undefined;
        const isHold = def.mode === "hold";
        return (
          <Card key={def.id} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-black">
                  {def.name}
                  {custom && <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">đã chỉnh</span>}
                </div>
                <div className="text-xs text-muted">{isHold ? "Giữ tư thế (tính giây)" : "Đếm rep"} · mã {def.id}</div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={d.enabled} onChange={(e) => setDraft(def.id, { enabled: e.target.checked })} />
                Bật bài này
              </label>
            </div>

            {!isHold && (
              <div className="grid grid-cols-3 gap-2 text-xs text-muted">
                <Field label={`Bắt đầu rep dưới (mặc định ${def.descendBelow}°)`} value={d.descendBelow} onChange={(v) => setDraft(def.id, { descendBelow: v })} />
                <Field label={`Kết thúc rep trên (mặc định ${def.ascendAbove}°)`} value={d.ascendAbove} onChange={(v) => setDraft(def.id, { ascendAbove: v })} />
                <Field label={`Đủ độ sâu dưới (mặc định ${def.goalAngle}°)`} value={d.goalAngle} onChange={(v) => setDraft(def.id, { goalAngle: v })} />
              </div>
            )}

            {def.faults.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="text-xs font-bold text-muted">Ngưỡng lỗi</div>
                {def.faults.map((f) => (
                  <div key={f.id} className="grid grid-cols-[1fr_auto] items-center gap-3 text-sm">
                    <span className="min-w-0">
                      <span className="font-bold">{f.label}</span>
                      <span className="block truncate text-xs text-muted">
                        {f.metric} {f.when === "above" ? "vượt" : "xuống dưới"} · mặc định {f.threshold}
                      </span>
                    </span>
                    <input
                      type="number"
                      step="any"
                      aria-label={`Ngưỡng ${f.label}`}
                      min={FAULT_MIN}
                      max={FAULT_MAX}
                      value={d.faults[f.id] ?? f.threshold}
                      onChange={(e) => setDraft(def.id, { faults: { ...d.faults, [f.id]: num(e.target.value) } })}
                      className="w-24 rounded-lg border border-border bg-surface-2 px-2 py-1.5 text-text"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy !== null} onClick={() => saveOne(def)} className="rounded-full bg-accent px-4 py-2 text-sm font-black text-accent-ink disabled:opacity-40">
                {busy === def.id ? "Đang lưu…" : "Lưu bài này"}
              </button>
              <button
                type="button"
                disabled={busy !== null || !custom}
                onClick={() => restoreOne(def)}
                className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text disabled:opacity-40"
              >
                Khôi phục mặc định
              </button>
            </div>
          </Card>
        );
      })}
      <p className="text-xs text-muted">
        Góc tính bằng độ, cho phép từ {ANGLE_MIN} đến {ANGLE_MAX}. Ngưỡng bắt đầu rep phải nhỏ hơn ngưỡng kết thúc, và đủ độ sâu phải nhỏ hơn ngưỡng bắt đầu.
      </p>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex flex-col gap-1">
      {label}
      <input
        type="number"
        step="any"
        min={ANGLE_MIN}
        max={ANGLE_MAX}
        value={value}
        onChange={(e) => onChange(num(e.target.value))}
        className="rounded-lg border border-border bg-surface-2 px-2 py-1.5 text-sm text-text"
      />
    </label>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { draftFrom, overrideFor, type Draft, type DefaultExercise } from "@/lib/admin/exercise-tuning";
import { ANGLE_MAX, ANGLE_MIN, COOLDOWN_MAX_MS, COOLDOWN_MIN_MS, DEFAULT_COOLDOWN_MS, FAULT_MAX, FAULT_MIN, type ExerciseTuning, type TuningFile } from "@/lib/pose/tuning";
import { SectionTitle } from "./AdminUI";
import { type ApiErr, errText, pick } from "@/features/i18n/api-error";

interface Payload {
  file: TuningFile;
  defaults: DefaultExercise[];
  kvReady: boolean;
  error?: string;
}

const num = (raw: string) => Number(raw.replace(",", "."));

// Chỉnh ngưỡng góc và bật/tắt từng bài AI. Lưu xong có hiệu lực ở buổi tập kế tiếp, không cần deploy.
export function ExerciseTuningPanel() {
  const { t } = useLocale();
  const [data, setData] = useState<Payload | null>(null);
  const [saved, setSaved] = useState<TuningFile | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [cooldown, setCooldown] = useState(DEFAULT_COOLDOWN_MS);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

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
        if (p.error) setErr(p);
        else reset(p);
      })
      .catch(() => setLoadFailed(true));
  }, []);

  if (!data && !err && !loadFailed) return <Card>{t("adm.loading")}</Card>;
  if (!data || !saved) return <Card><p className="text-sm text-danger">{loadFailed ? t("adm.t.loadFail") : errText(err, t)}</p></Card>;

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
        setErr(pick(d, "adm.saveFail"));
        return false;
      }
      reset({ ...data, file: d.file });
      setMsg(t("adm.t.saved"));
      return true;
    } catch {
      setErr({ errorKey: "adm.noConn" });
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
    if (!window.confirm(t("adm.t.restoreConfirm", { name: def.name }))) return;
    const next = { ...saved.exercises };
    delete next[def.id];
    void send(def.id, next, saved.cueCooldownMs);
  };

  const setDraft = (id: string, patch: Partial<Draft>) => setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }));

  return (
    <div className="flex flex-col gap-5">
      {!data.kvReady && <p className="text-sm text-warn">{t("adm.t.kvMissing")}</p>}
      <Card className="flex flex-col gap-3">
        <SectionTitle>{t("adm.t.general")}</SectionTitle>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold">{t("adm.t.cooldown.label")}</span>
          <span className="text-xs text-muted">{t("adm.t.cooldown.hint", { ms: DEFAULT_COOLDOWN_MS })}</span>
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
              {t("adm.t.cooldown.save")}
            </button>
          </div>
        </label>
      </Card>

      {msg && <p role="status" className="text-sm text-ok">{msg}</p>}
      {errText(err, t) && <p role="alert" className="text-sm text-danger">{errText(err, t)}</p>}

      <SectionTitle>{t("adm.t.count", { n: data.defaults.length })}</SectionTitle>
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
                  {custom && <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">{t("adm.t.custom")}</span>}
                </div>
                <div className="text-xs text-muted">{isHold ? t("adm.t.mode.hold") : t("adm.t.mode.rep")} · {t("adm.t.code", { id: def.id })}</div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={d.enabled} onChange={(e) => setDraft(def.id, { enabled: e.target.checked })} />
                {t("adm.t.enable")}
              </label>
            </div>

            {!isHold && (
              <div className="grid grid-cols-3 gap-2 text-xs text-muted">
                <Field label={t("adm.t.descend", { deg: def.descendBelow })} value={d.descendBelow} onChange={(v) => setDraft(def.id, { descendBelow: v })} />
                <Field label={t("adm.t.ascend", { deg: def.ascendAbove })} value={d.ascendAbove} onChange={(v) => setDraft(def.id, { ascendAbove: v })} />
                <Field label={t("adm.t.goal", { deg: def.goalAngle })} value={d.goalAngle} onChange={(v) => setDraft(def.id, { goalAngle: v })} />
              </div>
            )}

            {def.faults.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="text-xs font-bold text-muted">{t("adm.t.faults")}</div>
                {def.faults.map((f) => (
                  <div key={f.id} className="grid grid-cols-[1fr_auto] items-center gap-3 text-sm">
                    <span className="min-w-0">
                      <span className="font-bold">{f.label}</span>
                      <span className="block truncate text-xs text-muted">
                        {t("adm.t.fault.line", { metric: f.metric, when: f.when === "above" ? t("adm.t.fault.above") : t("adm.t.fault.below"), threshold: f.threshold })}
                      </span>
                    </span>
                    <input
                      type="number"
                      step="any"
                      aria-label={t("adm.t.fault.aria", { label: f.label })}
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
                {busy === def.id ? t("adm.t.saving") : t("adm.t.saveOne")}
              </button>
              <button
                type="button"
                disabled={busy !== null || !custom}
                onClick={() => restoreOne(def)}
                className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text disabled:opacity-40"
              >
                {t("adm.t.restore")}
              </button>
            </div>
          </Card>
        );
      })}
      <p className="text-xs text-muted">
        {t("adm.t.footer", { min: ANGLE_MIN, max: ANGLE_MAX })}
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

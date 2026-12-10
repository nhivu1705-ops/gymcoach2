"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { DEFAULT_FLAGS, PHOTO_LIMIT_MAX, type Flags } from "@/lib/admin/flags";
import { SectionTitle } from "./AdminUI";
import type { ModelCheck } from "@/lib/coach-chat/gemini-text";
import { type ApiErr, errText, pick } from "@/features/i18n/api-error";

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-surface-2 p-4">
      <span className="flex flex-col gap-1">
        <span className="font-bold">{label}</span>
        <span className="text-xs text-muted">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-5 w-9 shrink-0 accent-[var(--color-accent)]"
      />
    </label>
  );
}

// Bật/tắt tính năng và giới hạn ảnh mỗi người mỗi ngày. Lưu xong có hiệu lực ngay, không cần deploy.
export function SettingsPanel() {
  const { t } = useLocale();
  const [flags, setFlags] = useState<Flags | null>(null);
  const [kvReady, setKvReady] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [busy, setBusy] = useState(false);
  const [checks, setChecks] = useState<ModelCheck[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const runCheck = async () => {
    setChecking(true);
    setChecks(null);
    try {
      const res = await fetch("/api/admin/gemini-check", { method: "POST" });
      const d = (await res.json()) as { results?: ModelCheck[]; error?: string };
      if (d.results) setChecks(d.results);
      else setErr(pick(d, "adm.c.check.fail"));
    } catch {
      setErr({ errorKey: "adm.noConn" });
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    fetch("/api/admin/flags", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { flags?: Flags; kvReady?: boolean; error?: string }) => {
        if (d.error) setErr(d);
        setKvReady(d.kvReady !== false);
        setFlags(d.flags ?? DEFAULT_FLAGS);
      })
      .catch(() => {
        setLoadFailed(true);
        setFlags(DEFAULT_FLAGS);
      });
  }, []);

  if (flags === null) return <Card>{t("adm.loading")}</Card>;

  const save = async () => {
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/flags", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(flags) });
      const d = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok) setMsg(t("adm.c.saved"));
      else setErr(pick(d, "adm.saveFail"));
    } catch {
      setErr({ errorKey: "adm.noConn" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {!kvReady && <p className="text-sm text-warn">{t("adm.c.kvMissing")}</p>}
      <Card className="flex flex-col gap-3">
        <SectionTitle>{t("adm.c.switches")}</SectionTitle>
        <Toggle
          label={t("adm.c.photo.label")}
          hint={t("adm.c.photo.hint")}
          checked={flags.photoEnabled}
          onChange={(v) => setFlags({ ...flags, photoEnabled: v })}
        />
        <Toggle
          label={t("adm.c.chat.label")}
          hint={t("adm.c.chat.hint")}
          checked={flags.chatEnabled}
          onChange={(v) => setFlags({ ...flags, chatEnabled: v })}
        />
      </Card>
      <Card className="flex flex-col gap-3">
        <SectionTitle>{t("adm.c.limits")}</SectionTitle>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-bold">{t("adm.c.limit.label")}</span>
          <span className="text-xs text-muted">{t("adm.c.limit.hint")}</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={PHOTO_LIMIT_MAX}
            value={flags.photoDailyLimit}
            onChange={(e) => setFlags({ ...flags, photoDailyLimit: Number(e.target.value) })}
            className="w-32 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text"
          />
        </label>
      </Card>
      <Card className="flex flex-col gap-3">
        <SectionTitle>{t("adm.c.gemini")}</SectionTitle>
        <p className="text-xs text-muted">{t("adm.c.gemini.hint")}</p>
        <button type="button" disabled={checking} onClick={runCheck} className="w-fit rounded-full border border-accent px-4 py-2 text-sm font-bold text-accent disabled:opacity-40">
          {checking ? t("adm.c.check.running") : t("adm.c.check.run")}
        </button>
        {checks && (
          <ul className="flex flex-col gap-2 text-sm">
            {checks.map((c) => (
              <li key={c.model} className="rounded-xl bg-surface-2 p-3">
                <div className="font-bold">
                  <span className={c.ok ? "text-ok" : "text-danger"}>{c.ok ? "✓" : "✗"}</span> {c.model}
                  {c.status !== null && <span className="ml-2 text-xs text-muted">{t("adm.c.code", { status: c.status })}</span>}
                </div>
                <div className="text-xs text-muted">{c.message}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy} onClick={save} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40">
          {t("adm.c.save")}
        </button>
        {msg && <span role="status" className="text-sm text-ok">{msg}</span>}
        {errText(err, t) && <span role="alert" className="text-sm text-danger">{errText(err, t)}</span>}
        {loadFailed && <span role="alert" className="text-sm text-danger">{t("adm.c.loadFail")}</span>}
      </div>
    </div>
  );
}

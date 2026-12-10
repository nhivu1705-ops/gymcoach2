"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { Question } from "@/lib/community/qa";
import { StatTile } from "./AdminUI";
import { type ApiErr, errText, pick } from "@/features/i18n/api-error";

type Action = "hide" | "show" | "clear" | "delete";

export function CommunityPanel() {
  const { t, locale } = useLocale();
  const [queue, setQueue] = useState<Question[] | null>(null);
  const [total, setTotal] = useState(0);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [netErr, setNetErr] = useState(false);

  const load = () =>
    fetch("/api/admin/community", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ queue?: Question[]; total?: number; error?: string }>)
      .then((d) => {
        if (d.error) setErr(d);
        else {
          setQueue(d.queue ?? []);
          setTotal(d.total ?? 0);
          setErr(null);
          setNetErr(false);
        }
      })
      .catch(() => setErr({ errorKey: "adm.noConn" }));

  useEffect(() => {
    let alive = true;
    fetch("/api/admin/community", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ queue?: Question[]; total?: number; error?: string }>)
      .then((d) => {
        if (!alive) return;
        if (d.error) setErr(d);
        else {
          setQueue(d.queue ?? []);
          setTotal(d.total ?? 0);
        }
      })
      .catch(() => {
        if (alive) setNetErr(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const act = async (q: Question, action: Action) => {
    if (action === "delete" && !window.confirm(t("adm.m.confirmDelete"))) return;
    setBusyId(q.id);
    try {
      const r = await fetch("/api/admin/community", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: q.id, action }) });
      const d = (await r.json()) as { error?: string };
      if (!r.ok) setErr(pick(d, "adm.m.failed"));
      else await load();
    } catch {
      setErr({ errorKey: "adm.noConn" });
    } finally {
      setBusyId(null);
    }
  };

  if (queue === null && !err && !netErr) return <Card>{t("adm.m.loading")}</Card>;

  const hidden = (queue ?? []).filter((q) => q.hidden).length;
  const reported = (queue ?? []).filter((q) => q.reports > 0).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatTile label={t("adm.m.stat.questions")} value={total} />
        <StatTile label={t("adm.m.stat.reported")} value={reported} tone={reported ? "warn" : "default"} />
        <StatTile label={t("adm.m.stat.hidden")} value={hidden} tone={hidden ? "warn" : "default"} hint={t("adm.m.stat.hiddenHint")} />
      </div>

      {(err || netErr) && <p role="alert" className="text-sm text-danger">{errText(err, t) ?? t("adm.noConn")}</p>}

      {queue?.length === 0 && <Card className="text-sm text-muted">{t("adm.m.none")}</Card>}

      {queue?.map((q) => (
        <Card key={q.id} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {q.hidden ? (
              <span className="rounded-full bg-danger/15 px-2.5 py-0.5 font-bold text-danger">{t("adm.m.badge.hidden")}</span>
            ) : (
              <span className="rounded-full bg-warn/15 px-2.5 py-0.5 font-bold text-warn">{t("adm.m.badge.visible")}</span>
            )}
            <span className="rounded-full border border-border px-2.5 py-0.5 font-semibold text-muted">{t("adm.m.reports", { n: q.reports })}</span>
            {q.tag && <span className="rounded-full border border-border px-2.5 py-0.5 text-muted">{q.tag}</span>}
            <span className="text-muted">{q.authorName} · {new Date(q.createdAt).toLocaleString(locale === "en" ? "en-US" : "vi-VN")}</span>
          </div>
          <h2 className="font-black leading-[1.2]">{q.title}</h2>
          {q.body && <p className="whitespace-pre-line text-sm text-muted">{q.body}</p>}
          <div className="flex flex-wrap gap-2">
            {q.hidden ? (
              <button type="button" disabled={busyId === q.id} onClick={() => act(q, "show")} className="rounded-full bg-accent px-4 py-2 text-sm font-black text-accent-ink disabled:opacity-40">
                {t("adm.m.show")}
              </button>
            ) : (
              <button type="button" disabled={busyId === q.id} onClick={() => act(q, "hide")} className="rounded-full border border-border px-4 py-2 text-sm font-bold text-text disabled:opacity-40">
                {t("adm.m.hide")}
              </button>
            )}
            <button type="button" disabled={busyId === q.id} onClick={() => act(q, "clear")} className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text disabled:opacity-40">
              {t("adm.m.clear")}
            </button>
            <button type="button" disabled={busyId === q.id} onClick={() => act(q, "delete")} className="rounded-full px-4 py-2 text-sm font-bold text-danger hover:bg-danger/10 disabled:opacity-40">
              {t("adm.m.delete")}
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
}

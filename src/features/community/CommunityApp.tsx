"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useMe } from "@/features/auth/useMe";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { TITLE_MAX, TITLE_MIN, TAG_MAX, BODY_MAX, type Question } from "@/lib/community/qa";
import { api } from "./types";
import { type ApiErr, errText } from "@/features/i18n/api-error";

export function CommunityApp() {
  const { t } = useLocale();
  const me = useMe();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState<ApiErr | null>(null);
  const [open, setOpen] = useState(false);

  const load = () =>
    api<{ questions: Question[] }>("/api/community/questions").then((r) => {
      if (r.ok) {
        setQuestions(r.data.questions);
        setError(null);
      } else setError(r.err);
    });

  useEffect(() => {
    let alive = true;
    api<{ questions: Question[] }>("/api/community/questions").then((r) => {
      if (!alive) return;
      if (r.ok) setQuestions(r.data.questions);
      else setError(r.err);
    });
    return () => {
      alive = false;
    };
  }, []);

  const loggedIn = me.state === "user" || me.state === "admin";

  return (
    <>
      <PageHeader
        eyebrow={t("cm.eyebrow")}
        title={t("cm.title")}
        description={t("cm.desc")}
        action={
          loggedIn ? (
            <button onClick={() => setOpen((v) => !v)} className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)]">
              {open ? t("cm.close") : t("cm.ask")}
            </button>
          ) : null
        }
      />
      <div className="flex flex-col gap-4 p-5 md:p-8">
        {!loggedIn && me.state !== "loading" && (
          <Card className="flex flex-col gap-2 text-sm">
            <p>{t("cm.loginNeed")}</p>
            <Link href="/auth" className="w-fit font-bold text-accent hover:underline">{t("cm.login")} →</Link>
          </Card>
        )}

        {open && loggedIn && <AskForm onPosted={() => { setOpen(false); load(); }} />}

        {errText(error, t) && <p role="alert" className="text-sm text-danger">{errText(error, t)}</p>}
        {questions === null && !error && <p className="text-sm text-muted">{t("cm.loading")}</p>}
        {questions?.length === 0 && <Card className="text-sm text-muted">{t("cm.empty")}</Card>}

        {questions?.map((q) => (
          <Link key={q.id} href={`/community/view?id=${encodeURIComponent(q.id)}`}>
            <Card className="flex flex-col gap-2 transition-colors hover:border-accent/30">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                {q.tag && <span className="rounded-full border border-border px-2 py-0.5 font-semibold text-text">{q.tag}</span>}
                <span>{q.authorName}</span>
                <span aria-hidden>·</span>
                <span>{q.answers.length} {t("cm.answerCount")}</span>
              </div>
              <h2 className="font-black leading-[1.2]">{q.title}</h2>
              {q.body && <p className="line-clamp-2 text-sm text-muted">{q.body}</p>}
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}

function AskForm({ onPosted }: { onPosted: () => void }) {
  const { t } = useLocale();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiErr | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await api<{ question: Question }>("/api/community/questions", { method: "POST", body: JSON.stringify({ title, body, tag }) });
    setBusy(false);
    if (r.ok) onPosted();
    else setError(r.err);
  };

  const field = "w-full rounded-xl border border-border bg-slate-900/60 px-3 py-2.5 text-sm text-text outline-none focus:border-accent/50";
  return (
    <Card>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t("cm.field.title")}
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={TITLE_MAX} placeholder={t("cm.placeholder.title")} />
          <span className="text-xs font-normal text-muted">{t("cm.minChars", { n: TITLE_MIN })}</span>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t("cm.field.tag")}
          <input className={field} value={tag} onChange={(e) => setTag(e.target.value)} maxLength={TAG_MAX} placeholder="Squat, Plank…" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t("cm.detail")}
          <textarea className={`${field} min-h-28`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={BODY_MAX} />
        </label>
        {errText(error, t) && <p role="alert" className="text-sm text-danger">{errText(error, t)}</p>}
        <button disabled={busy} className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-50">
          {busy ? t("cm.posting") : t("cm.submit")}
        </button>
      </form>
    </Card>
  );
}

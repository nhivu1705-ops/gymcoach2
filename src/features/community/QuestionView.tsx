"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useMe } from "@/features/auth/useMe";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { ANSWER_MAX, type Question } from "@/lib/community/qa";
import { api } from "./types";
import { type ApiErr, errText } from "@/features/i18n/api-error";

export function QuestionView({ id }: { id: string }) {
  const { t } = useLocale();
  const me = useMe();
  const [q, setQ] = useState<Question | null>(null);
  const [error, setError] = useState<ApiErr | null>(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<ApiErr | null>(null);

  useEffect(() => {
    let alive = true;
    api<{ question: Question }>(`/api/community/questions/${id}`).then((r) => {
      if (!alive) return;
      if (r.ok) setQ(r.data.question);
      else setError(r.err);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  const loggedIn = me.state === "user" || me.state === "admin";

  const sendAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    const r = await api<{ question: Question }>(`/api/community/questions/${id}/answers`, { method: "POST", body: JSON.stringify({ body: answer }) });
    setBusy(false);
    if (r.ok) {
      setQ(r.data.question);
      setAnswer("");
    } else setNotice(r.err);
  };

  const helpful = async (answerId: string) => {
    const r = await api<{ question: Question }>(`/api/community/questions/${id}/helpful`, { method: "POST", body: JSON.stringify({ answerId }) });
    if (r.ok) setQ(r.data.question);
    else setNotice(r.err);
  };

  const report = async () => {
    const r = await api<{ ok: boolean }>(`/api/community/questions/${id}/report`, { method: "POST" });
    setNotice(r.ok ? { error: t("cm.reported") } : r.err);
  };

  if (error) return <div className="p-8 text-sm text-danger">{errText(error, t)} <Link href="/community" className="text-accent">← {t("cm.back")}</Link></div>;
  if (!q) return <div className="p-8 text-sm text-muted">{t("cm.loadingShort")}</div>;

  return (
    <>
      <PageHeader
        eyebrow={q.tag ?? t("cm.title")}
        title={q.title}
        description={`${q.authorName} hỏi lúc ${new Date(q.createdAt).toLocaleString("vi-VN")}`}
        action={<Link href="/community" className="text-sm font-bold text-muted hover:text-text">← {t("cm.allQuestions")}</Link>}
      />
      <div className="flex flex-col gap-4 p-5 md:p-8">
        {q.body && (
          <Card>
            <p className="whitespace-pre-line text-sm leading-relaxed">{q.body}</p>
            <button onClick={report} className="mt-3 text-xs text-muted hover:text-danger">{t("cm.report")}</button>
          </Card>
        )}

        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{q.answers.length} {t("cm.answersLabel")}</h2>
        {q.answers.length === 0 && <p className="text-sm text-muted">{t("cm.noAnswers")}</p>}
        {[...q.answers].sort((a, b) => b.helpful - a.helpful).map((a) => (
          <Card key={a.id} className="flex flex-col gap-2">
            <div className="text-xs text-muted">{a.authorName}</div>
            <p className="whitespace-pre-line text-sm leading-relaxed">{a.body}</p>
            <button
              onClick={() => (loggedIn ? helpful(a.id) : setNotice({ error: t("cm.loginHelpful") }))}
              className="w-fit rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted hover:text-text"
            >
              {t("cm.helpfulBtn", { n: a.helpful })}
            </button>
          </Card>
        ))}

        {loggedIn ? (
          <form onSubmit={sendAnswer} className="flex flex-col gap-2">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              maxLength={ANSWER_MAX}
              placeholder={t("cm.writeAnswer")}
              className="min-h-24 w-full rounded-xl border border-border bg-slate-900/60 px-3 py-2.5 text-sm text-text outline-none focus:border-accent/50"
            />
            <button disabled={busy || !answer.trim()} className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-50">
              {busy ? t("cm.sending") : t("cm.reply")}
            </button>
          </form>
        ) : (
          <p className="text-sm text-muted">
            <Link href="/auth" className="font-bold text-accent">{t("cm.login")}</Link> {t("cm.toReply")}
          </p>
        )}
        {notice && <p role="status" className="text-sm text-muted">{errText(notice, t)}</p>}
      </div>
    </>
  );
}

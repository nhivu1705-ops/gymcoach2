"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useMe } from "@/features/auth/useMe";
import { ANSWER_MAX, type Question } from "@/lib/community/qa";
import { api } from "./types";

export function QuestionView({ id }: { id: string }) {
  const me = useMe();
  const [q, setQ] = useState<Question | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api<{ question: Question }>(`/api/community/questions/${id}`).then((r) => {
      if (!alive) return;
      if (r.ok) setQ(r.data.question);
      else setError(r.error);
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
    } else setNotice(r.error);
  };

  const helpful = async (answerId: string) => {
    const r = await api<{ question: Question }>(`/api/community/questions/${id}/helpful`, { method: "POST", body: JSON.stringify({ answerId }) });
    if (r.ok) setQ(r.data.question);
    else setNotice(r.error);
  };

  const report = async () => {
    const r = await api<{ ok: boolean }>(`/api/community/questions/${id}/report`, { method: "POST" });
    setNotice(r.ok ? "Cảm ơn bạn đã báo cáo. Admin sẽ xem lại." : r.error);
  };

  if (error) return <div className="p-8 text-sm text-danger">{error} <Link href="/community" className="text-accent">← Quay lại</Link></div>;
  if (!q) return <div className="p-8 text-sm text-muted">Đang tải…</div>;

  return (
    <>
      <PageHeader
        eyebrow={q.tag ?? "Hỏi đáp"}
        title={q.title}
        description={`${q.authorName} hỏi lúc ${new Date(q.createdAt).toLocaleString("vi-VN")}`}
        action={<Link href="/community" className="text-sm font-bold text-muted hover:text-text">← Tất cả câu hỏi</Link>}
      />
      <div className="flex flex-col gap-4 p-5 md:p-8">
        {q.body && (
          <Card>
            <p className="whitespace-pre-line text-sm leading-relaxed">{q.body}</p>
            <button onClick={report} className="mt-3 text-xs text-muted hover:text-danger">Báo cáo bài này</button>
          </Card>
        )}

        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{q.answers.length} câu trả lời</h2>
        {q.answers.length === 0 && <p className="text-sm text-muted">Chưa có câu trả lời.</p>}
        {[...q.answers].sort((a, b) => b.helpful - a.helpful).map((a) => (
          <Card key={a.id} className="flex flex-col gap-2">
            <div className="text-xs text-muted">{a.authorName}</div>
            <p className="whitespace-pre-line text-sm leading-relaxed">{a.body}</p>
            <button
              onClick={() => (loggedIn ? helpful(a.id) : setNotice("Đăng nhập để đánh dấu hữu ích."))}
              className="w-fit rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-muted hover:text-text"
            >
              Hữu ích · {a.helpful}
            </button>
          </Card>
        ))}

        {loggedIn ? (
          <form onSubmit={sendAnswer} className="flex flex-col gap-2">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              maxLength={ANSWER_MAX}
              placeholder="Viết câu trả lời…"
              className="min-h-24 w-full rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2.5 text-sm text-text outline-none focus:border-accent/50"
            />
            <button disabled={busy || !answer.trim()} className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-50">
              {busy ? "Đang gửi…" : "Trả lời"}
            </button>
          </form>
        ) : (
          <p className="text-sm text-muted">
            <Link href="/auth" className="font-bold text-accent">Đăng nhập</Link> để trả lời.
          </p>
        )}
        {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
      </div>
    </>
  );
}

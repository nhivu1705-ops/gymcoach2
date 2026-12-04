"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useMe } from "@/features/auth/useMe";
import { TITLE_MAX, TITLE_MIN, TAG_MAX, BODY_MAX, type Question } from "@/lib/community/qa";
import { api } from "./types";

export function CommunityApp() {
  const me = useMe();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const load = () =>
    api<{ questions: Question[] }>("/api/community/questions").then((r) => {
      if (r.ok) {
        setQuestions(r.data.questions);
        setError(null);
      } else setError(r.error);
    });

  useEffect(() => {
    let alive = true;
    api<{ questions: Question[] }>("/api/community/questions").then((r) => {
      if (!alive) return;
      if (r.ok) setQuestions(r.data.questions);
      else setError(r.error);
    });
    return () => {
      alive = false;
    };
  }, []);

  const loggedIn = me.state === "user" || me.state === "admin";

  return (
    <>
      <PageHeader
        eyebrow="Cộng đồng"
        title="Hỏi đáp"
        description="Đặt câu hỏi về bài tập, form, đau hay lịch tập. Đừng đăng số điện thoại hay email. Đây là chia sẻ giữa người tập, không thay thế bác sĩ."
        action={
          loggedIn ? (
            <button onClick={() => setOpen((v) => !v)} className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)]">
              {open ? "Đóng" : "Đặt câu hỏi"}
            </button>
          ) : null
        }
      />
      <div className="flex flex-col gap-4 p-5 md:p-8">
        {!loggedIn && me.state !== "loading" && (
          <Card className="flex flex-col gap-2 text-sm">
            <p>Bạn cần đăng nhập để đặt câu hỏi và trả lời. Bạn vẫn có thể đọc các câu hỏi bên dưới.</p>
            <Link href="/auth" className="w-fit font-bold text-accent hover:underline">Đăng nhập →</Link>
          </Card>
        )}

        {open && loggedIn && <AskForm onPosted={() => { setOpen(false); load(); }} />}

        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        {questions === null && !error && <p className="text-sm text-muted">Đang tải câu hỏi…</p>}
        {questions?.length === 0 && <Card className="text-sm text-muted">Chưa có câu hỏi nào. Hãy là người đầu tiên đặt câu hỏi.</Card>}

        {questions?.map((q) => (
          <Link key={q.id} href={`/community/view?id=${encodeURIComponent(q.id)}`}>
            <Card className="flex flex-col gap-2 transition-colors hover:border-accent/30">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                {q.tag && <span className="rounded-full border border-white/10 px-2 py-0.5 font-semibold text-text">{q.tag}</span>}
                <span>{q.authorName}</span>
                <span aria-hidden>·</span>
                <span>{q.answers.length} trả lời</span>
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
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await api<{ question: Question }>("/api/community/questions", { method: "POST", body: JSON.stringify({ title, body, tag }) });
    setBusy(false);
    if (r.ok) onPosted();
    else setError(r.error);
  };

  const field = "w-full rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2.5 text-sm text-text outline-none focus:border-accent/50";
  return (
    <Card>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Tiêu đề
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={TITLE_MAX} placeholder="Ví dụ: Squat đau gối khi xuống sâu" />
          <span className="text-xs font-normal text-muted">Ít nhất {TITLE_MIN} ký tự</span>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Tag bài tập (không bắt buộc)
          <input className={field} value={tag} onChange={(e) => setTag(e.target.value)} maxLength={TAG_MAX} placeholder="Squat, Plank…" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Chi tiết
          <textarea className={`${field} min-h-28`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={BODY_MAX} />
        </label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button disabled={busy} className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-50">
          {busy ? "Đang đăng…" : "Đăng câu hỏi"}
        </button>
      </form>
    </Card>
  );
}

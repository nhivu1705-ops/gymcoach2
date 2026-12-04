"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import type { Question } from "@/lib/community/qa";
import { StatTile } from "./AdminUI";

type Action = "hide" | "show" | "clear" | "delete";

export function CommunityPanel() {
  const [queue, setQueue] = useState<Question[] | null>(null);
  const [total, setTotal] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () =>
    fetch("/api/admin/community", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ queue?: Question[]; total?: number; error?: string }>)
      .then((d) => {
        if (d.error) setErr(d.error);
        else {
          setQueue(d.queue ?? []);
          setTotal(d.total ?? 0);
          setErr(null);
        }
      })
      .catch(() => setErr("Không kết nối được tới máy chủ."));

  useEffect(() => {
    let alive = true;
    fetch("/api/admin/community", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ queue?: Question[]; total?: number; error?: string }>)
      .then((d) => {
        if (!alive) return;
        if (d.error) setErr(d.error);
        else {
          setQueue(d.queue ?? []);
          setTotal(d.total ?? 0);
        }
      })
      .catch(() => alive && setErr("Không kết nối được tới máy chủ."));
    return () => {
      alive = false;
    };
  }, []);

  const act = async (q: Question, action: Action) => {
    if (action === "delete" && !window.confirm("Xóa hẳn câu hỏi này? Không khôi phục được.")) return;
    setBusyId(q.id);
    try {
      const r = await fetch("/api/admin/community", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: q.id, action }) });
      const d = (await r.json()) as { error?: string };
      if (!r.ok) setErr(d.error ?? "Không xử lý được.");
      else await load();
    } catch {
      setErr("Không kết nối được tới máy chủ.");
    } finally {
      setBusyId(null);
    }
  };

  if (queue === null && !err) return <Card>Đang tải hàng chờ…</Card>;

  const hidden = (queue ?? []).filter((q) => q.hidden).length;
  const reported = (queue ?? []).filter((q) => q.reports > 0).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatTile label="Câu hỏi" value={total} />
        <StatTile label="Có báo cáo" value={reported} tone={reported ? "warn" : "default"} />
        <StatTile label="Đang bị ẩn" value={hidden} tone={hidden ? "warn" : "default"} hint="Chỉ người đăng và admin thấy" />
      </div>

      {err && <p role="alert" className="text-sm text-danger">{err}</p>}

      {queue?.length === 0 && <Card className="text-sm text-muted">Không có bài nào cần xem lại.</Card>}

      {queue?.map((q) => (
        <Card key={q.id} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {q.hidden ? (
              <span className="rounded-full bg-danger/15 px-2.5 py-0.5 font-bold text-danger">Đang ẩn</span>
            ) : (
              <span className="rounded-full bg-warn/15 px-2.5 py-0.5 font-bold text-warn">Hiện</span>
            )}
            <span className="rounded-full border border-white/10 px-2.5 py-0.5 font-semibold text-muted">{q.reports} báo cáo</span>
            {q.tag && <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-muted">{q.tag}</span>}
            <span className="text-muted">{q.authorName} · {new Date(q.createdAt).toLocaleString("vi-VN")}</span>
          </div>
          <h2 className="font-black leading-[1.2]">{q.title}</h2>
          {q.body && <p className="whitespace-pre-line text-sm text-muted">{q.body}</p>}
          <div className="flex flex-wrap gap-2">
            {q.hidden ? (
              <button type="button" disabled={busyId === q.id} onClick={() => act(q, "show")} className="rounded-full bg-accent px-4 py-2 text-sm font-black text-accent-ink disabled:opacity-40">
                Hiện lại
              </button>
            ) : (
              <button type="button" disabled={busyId === q.id} onClick={() => act(q, "hide")} className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-text disabled:opacity-40">
                Ẩn bài
              </button>
            )}
            <button type="button" disabled={busyId === q.id} onClick={() => act(q, "clear")} className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text disabled:opacity-40">
              Báo cáo sai, xóa báo cáo
            </button>
            <button type="button" disabled={busyId === q.id} onClick={() => act(q, "delete")} className="rounded-full px-4 py-2 text-sm font-bold text-danger hover:bg-danger/10 disabled:opacity-40">
              Xóa hẳn
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
}

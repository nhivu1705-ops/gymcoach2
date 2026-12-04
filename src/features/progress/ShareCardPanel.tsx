"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { buildShareCard } from "@/lib/progress/share";
import type { SessionRecord } from "@/lib/progress/history";
import { drawShareCard, SHARE_H, SHARE_W } from "./drawShareCard";

// Thẻ 9:16 của buổi gần nhất. Ảnh chỉ tạo trên trình duyệt khi bấm tải, không gửi đi đâu.
export function ShareCardPanel({ sessions, now }: { sessions: readonly SessionRecord[]; now: Date }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const nowKey = now.getTime();
  const last = useMemo(() => [...sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0], [sessions]);
  const data = useMemo(() => (last ? buildShareCard(last, sessions, new Date(nowKey)) : null), [last, sessions, nowKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    canvas.width = SHARE_W;
    canvas.height = SHARE_H;
    const ctx = canvas.getContext("2d");
    if (ctx) drawShareCard(ctx, data);
  }, [data]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        setError("Không tạo được ảnh trên trình duyệt này.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gymcoach-buoi-tap.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  return (
    <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex flex-1 flex-col gap-2">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Thẻ chia sẻ</div>
        {data ? (
          <>
            <p className="text-sm text-muted">Thẻ 9:16 của buổi gần nhất: rep chuẩn, form, chuỗi ngày và nhóm cơ đã tập.</p>
            <button type="button" onClick={download} className="self-start rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink">
              Tải thẻ về máy
            </button>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          </>
        ) : (
          <p className="text-sm text-muted">Hoàn thành một buổi tập để tạo thẻ chia sẻ.</p>
        )}
      </div>
      {data && (
        <canvas ref={canvasRef} aria-label="Xem trước thẻ chia sẻ buổi tập" className="w-40 max-w-full self-center rounded-2xl border border-white/10" />
      )}
    </Card>
  );
}

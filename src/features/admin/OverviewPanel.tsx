"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { photoSuccessPct, avgSeconds, type DayStat } from "@/lib/admin/stats";
import type { Flags } from "@/lib/admin/flags";
import { StatTile, SectionTitle } from "./AdminUI";

interface StatsPayload {
  kvReady?: boolean;
  error?: string;
  users?: number;
  dau?: number;
  wau?: number;
  days?: DayStat[];
  flags?: Flags;
}

// Trang tổng quan: số liệu chính hôm nay và cảnh báo nếu có lỗi hoặc tính năng đang tắt.
export function OverviewPanel() {
  const [d, setD] = useState<StatsPayload | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((x: StatsPayload) => {
        if (x.error) setErr(x.error);
        setD(x);
      })
      .catch(() => setErr("Không tải được số liệu."));
  }, []);

  if (!d && !err) return <Card>Đang tải…</Card>;
  const today: DayStat | undefined = d?.days?.[d.days.length - 1];
  const photoPct = today ? photoSuccessPct(today.photos, today.photoErrors) : null;
  const photoSec = today ? avgSeconds(today.photos, today.photoMs) : null;
  const warnings: string[] = [];
  if (d?.flags && !d.flags.photoEnabled) warnings.push("Chụp ảnh đang tắt.");
  if (d?.flags && !d.flags.chatEnabled) warnings.push("Chat với PT đang tắt.");
  if (photoPct !== null && photoPct < 80) warnings.push(`Tỷ lệ chụp ảnh thành công hôm nay chỉ ${photoPct}%.`);

  return (
    <div className="flex flex-col gap-5">
      {err && <p className="text-sm text-danger">{err}</p>}
      {d && d.kvReady === false && <p className="text-sm text-warn">Chưa kết nối kho dữ liệu, số liệu đang trống.</p>}
      {warnings.length > 0 && (
        <Card className="flex flex-col gap-2 border-warn/40 bg-warn/10">
          <SectionTitle>Cần chú ý</SectionTitle>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {warnings.map((w) => <li key={w}>• {w}</li>)}
          </ul>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Người dùng" value={d?.users ?? "—"} />
        <StatTile label="Hoạt động hôm nay" value={d?.dau ?? "—"} hint="Đã đồng bộ dữ liệu" tone="accent" />
        <StatTile label="Hoạt động 7 ngày" value={d?.wau ?? "—"} hint="Người khác nhau" />
        <StatTile label="Chat hôm nay" value={today?.chats ?? "—"} hint={today ? `${today.errors} lỗi` : undefined} />
        <StatTile label="Ảnh hôm nay" value={today?.photos ?? "—"} hint={photoPct !== null ? `${photoPct}% thành công` : "Chưa có lượt"} />
        <StatTile label="Thời gian chụp ảnh" value={photoSec !== null ? `${photoSec}s` : "—"} hint="Trung bình hôm nay" />
        <StatTile label="Chức năng" value={d?.flags?.photoEnabled === false || d?.flags?.chatEnabled === false ? "Có tắt" : "Đang bật"} tone={warnings.length ? "warn" : "accent"} hint="Xem ở mục Cài đặt" />
        <StatTile label="Giới hạn ảnh" value={d?.flags ? (d.flags.photoDailyLimit === 0 ? "Không" : `${d.flags.photoDailyLimit}/ngày`) : "—"} hint="Mỗi người đăng nhập" />
      </div>
      <Card className="flex flex-wrap gap-2">
        <Link href="/admin/users" className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text">Người dùng</Link>
        <Link href="/admin/usage" className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text">Dùng AI chi tiết</Link>
        <Link href="/admin/settings" className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text">Bật/tắt tính năng</Link>
      </Card>
    </div>
  );
}

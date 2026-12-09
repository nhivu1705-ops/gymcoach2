"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { photoSuccessPct, avgSeconds, type DayStat } from "@/lib/admin/stats";
import type { Flags } from "@/lib/admin/flags";
import { StatTile, SectionTitle } from "./AdminUI";
import { InsightsPanel } from "./InsightsPanel";

interface StatsPayload {
  kvReady?: boolean;
  error?: string;
  users?: number;
  dau?: number;
  wau?: number;
  days?: DayStat[];
  flags?: Flags;
  signupsMonth?: number;
  growth?: { date: string; total: number }[];
  returningPct?: number | null;
  totals14?: { chats: number; photos: number; errors: number };
}

// Cột tăng trưởng: tổng tài khoản mỗi ngày, cao nhất là 100% so với ngày lớn nhất trong khoảng.
function GrowthCard({ growth }: { growth: { date: string; total: number }[] }) {
  const max = Math.max(1, ...growth.map((g) => g.total));
  return (
    <Card className="flex flex-col gap-3">
      <SectionTitle>Tăng trưởng 7 ngày</SectionTitle>
      {growth.length === 0 ? (
        <p className="text-sm text-muted">Chưa có dữ liệu.</p>
      ) : (
        <div className="flex h-40 items-end gap-2" role="img" aria-label="Tổng tài khoản theo ngày">
          {growth.map((g) => (
            <div key={g.date} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[11px] font-bold tabular-nums text-muted">{g.total}</span>
              <div className="w-full rounded-t-lg bg-[image:var(--gradient-lime)]" style={{ height: Math.max(6, Math.round((g.total / max) * 110)) }} title={g.date} />
              <span className="text-[11px] text-muted">{g.date.slice(5)}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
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
        <StatTile label="Người dùng" value={d?.users ?? "—"} hint={d?.signupsMonth !== undefined ? `+${d.signupsMonth} đăng ký tháng này` : undefined} />
        <StatTile label="Hoạt động hôm nay" value={d?.dau ?? "—"} hint="Đã đồng bộ dữ liệu" tone="accent" />
        <StatTile label="Hoạt động 7 ngày" value={d?.wau ?? "—"} hint="Người khác nhau" />
        <StatTile label="Quay lại" value={d?.returningPct != null ? `${d.returningPct}%` : "—"} hint="Trong số người hoạt động hôm nay" />
        <StatTile label="Chat hôm nay" value={today?.chats ?? "—"} hint={today ? `${today.errors} lỗi` : undefined} />
        <StatTile label="Ảnh hôm nay" value={today?.photos ?? "—"} hint={photoPct !== null ? `${photoPct}% thành công` : "Chưa có lượt"} />
        <StatTile label="Thời gian chụp ảnh" value={photoSec !== null ? `${photoSec}s` : "—"} hint="Trung bình hôm nay" />
        <StatTile label="Chức năng" value={d?.flags?.photoEnabled === false || d?.flags?.chatEnabled === false ? "Có tắt" : "Đang bật"} tone={warnings.length ? "warn" : "accent"} hint="Xem ở mục Cài đặt" />
        <StatTile label="Giới hạn ảnh" value={d?.flags ? (d.flags.photoDailyLimit === 0 ? "Không" : `${d.flags.photoDailyLimit}/ngày`) : "—"} hint="Mỗi người đăng nhập" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <GrowthCard growth={d?.growth ?? []} />
        <Card className="flex flex-col gap-3">
          <SectionTitle>Sử dụng 14 ngày</SectionTitle>
          <ul className="flex flex-col divide-y divide-border text-sm">
            <li className="flex justify-between py-2"><span>Lượt chat với PT</span><span className="font-bold tabular-nums">{d?.totals14?.chats ?? "—"}</span></li>
            <li className="flex justify-between py-2"><span>Lượt chụp ảnh</span><span className="font-bold tabular-nums">{d?.totals14?.photos ?? "—"}</span></li>
            <li className="flex justify-between py-2"><span>Lỗi ghi nhận</span><span className="font-bold tabular-nums">{d?.totals14?.errors ?? "—"}</span></li>
          </ul>
          <p className="text-xs text-muted">Số liệu thật từ bộ đếm ẩn danh. Chưa theo dõi lượt tạo kế hoạch hay ghi buổi tập.</p>
        </Card>
      </div>
      <Card className="flex flex-wrap gap-2">
        <Link href="/admin/users" className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">Người dùng</Link>
        <Link href="/admin/usage" className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">Dùng AI chi tiết</Link>
        <Link href="/admin/settings" className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">Bật/tắt tính năng</Link>
      </Card>
      <InsightsPanel />
    </div>
  );
}

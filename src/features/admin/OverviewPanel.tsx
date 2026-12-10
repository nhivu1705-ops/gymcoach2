"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { photoSuccessPct, avgSeconds, type DayStat } from "@/lib/admin/stats";
import type { Flags } from "@/lib/admin/flags";
import { StatTile, SectionTitle } from "./AdminUI";
import { InsightsPanel } from "./InsightsPanel";
import { type ApiErr, errText } from "@/features/i18n/api-error";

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
  const { t } = useLocale();
  const max = Math.max(1, ...growth.map((g) => g.total));
  return (
    <Card className="flex flex-col gap-3">
      <SectionTitle>{t("adm.o.growth.title")}</SectionTitle>
      {growth.length === 0 ? (
        <p className="text-sm text-muted">{t("adm.o.growth.empty")}</p>
      ) : (
        <div className="flex h-40 items-end gap-2" role="img" aria-label={t("adm.o.growth.aria")}>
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
  const { t } = useLocale();
  const [d, setD] = useState<StatsPayload | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((x: StatsPayload) => {
        if (x.error) setErr(x);
        setD(x);
      })
      .catch(() => setLoadFailed(true));
  }, []);

  if (!d && !err && !loadFailed) return <Card>{t("adm.loading")}</Card>;
  const today: DayStat | undefined = d?.days?.[d.days.length - 1];
  const photoPct = today ? photoSuccessPct(today.photos, today.photoErrors) : null;
  const photoSec = today ? avgSeconds(today.photos, today.photoMs) : null;
  const warnings: string[] = [];
  if (d?.flags && !d.flags.photoEnabled) warnings.push(t("adm.o.warn.photoOff"));
  if (d?.flags && !d.flags.chatEnabled) warnings.push(t("adm.o.warn.chatOff"));
  if (photoPct !== null && photoPct < 80) warnings.push(t("adm.o.warn.photoPct", { pct: photoPct }));

  return (
    <div className="flex flex-col gap-5">
      {loadFailed && <p className="text-sm text-danger">{t("adm.o.loadFail")}</p>}
      {errText(err, t) && <p className="text-sm text-danger">{errText(err, t)}</p>}
      {d && d.kvReady === false && <p className="text-sm text-warn">{t("adm.o.kvMissing")}</p>}
      {warnings.length > 0 && (
        <Card className="flex flex-col gap-2 border-warn/40 bg-warn/10">
          <SectionTitle>{t("adm.o.attention")}</SectionTitle>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {warnings.map((w) => <li key={w}>• {w}</li>)}
          </ul>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={t("adm.o.users")} value={d?.users ?? "—"} hint={d?.signupsMonth !== undefined ? t("adm.o.signupsMonth", { n: d.signupsMonth }) : undefined} />
        <StatTile label={t("adm.o.activeToday")} value={d?.dau ?? "—"} hint={t("adm.o.synced")} tone="accent" />
        <StatTile label={t("adm.o.active7")} value={d?.wau ?? "—"} hint={t("adm.o.distinct")} />
        <StatTile label={t("adm.o.returning")} value={d?.returningPct != null ? `${d.returningPct}%` : "—"} hint={t("adm.o.returningHint")} />
        <StatTile label={t("adm.o.chatToday")} value={today?.chats ?? "—"} hint={today ? t("adm.o.errCount", { n: today.errors }) : undefined} />
        <StatTile label={t("adm.o.photosToday")} value={today?.photos ?? "—"} hint={photoPct !== null ? t("adm.o.pctOk", { pct: photoPct }) : t("adm.o.noneYet")} />
        <StatTile label={t("adm.o.photoSec")} value={photoSec !== null ? `${photoSec}s` : "—"} hint={t("adm.o.avgToday")} />
        <StatTile label={t("adm.o.features")} value={d?.flags?.photoEnabled === false || d?.flags?.chatEnabled === false ? t("adm.o.someOff") : t("adm.o.allOn")} tone={warnings.length ? "warn" : "accent"} hint={t("adm.o.seeSettings")} />
        <StatTile label={t("adm.o.photoLimit")} value={d?.flags ? (d.flags.photoDailyLimit === 0 ? t("adm.o.none") : t("adm.o.perDay", { n: d.flags.photoDailyLimit })) : "—"} hint={t("adm.o.perUser")} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <GrowthCard growth={d?.growth ?? []} />
        <Card className="flex flex-col gap-3">
          <SectionTitle>{t("adm.o.use14")}</SectionTitle>
          <ul className="flex flex-col divide-y divide-border text-sm">
            <li className="flex justify-between py-2"><span>{t("adm.o.chatsPt")}</span><span className="font-bold tabular-nums">{d?.totals14?.chats ?? "—"}</span></li>
            <li className="flex justify-between py-2"><span>{t("adm.o.photoCount")}</span><span className="font-bold tabular-nums">{d?.totals14?.photos ?? "—"}</span></li>
            <li className="flex justify-between py-2"><span>{t("adm.o.errRecorded")}</span><span className="font-bold tabular-nums">{d?.totals14?.errors ?? "—"}</span></li>
          </ul>
          <p className="text-xs text-muted">{t("adm.o.anonNote")}</p>
        </Card>
      </div>
      <Card className="flex flex-wrap gap-2">
        <Link href="/admin/users" className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">{t("adm.o.linkUsers")}</Link>
        <Link href="/admin/usage" className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">{t("adm.o.linkUsage")}</Link>
        <Link href="/admin/settings" className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">{t("adm.o.linkSettings")}</Link>
      </Card>
      <InsightsPanel />
    </div>
  );
}

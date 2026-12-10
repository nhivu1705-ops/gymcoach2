"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";
import { SectionTitle, StatTile } from "./AdminUI";
import type { Count, Insights } from "@/lib/admin/insights";
import { type ApiErr, errText } from "@/features/i18n/api-error";

// Khoá nhãn cho các giá trị lưu trong dữ liệu. Giá trị lạ thì hiện nguyên văn.
const GOAL_LABEL: Record<string, MessageKey> = { base: "adm.i.goal.base", fatloss: "adm.i.goal.fatloss", muscle: "adm.i.goal.muscle" };
const LEVEL_LABEL: Record<string, MessageKey> = { beginner: "adm.i.level.beginner", intermediate: "adm.i.level.intermediate", advanced: "adm.i.level.advanced" };
const FREQ_LABEL: Record<string, MessageKey> = { "1-2": "adm.i.freq.1", "3-4": "adm.i.freq.2", "5+": "adm.i.freq.3" };
const INJURY_LABEL: Record<string, MessageKey> = { knee: "adm.i.injury.knee", wrist: "adm.i.injury.wrist", lowerBack: "adm.i.injury.lowerBack", shoulder: "adm.i.injury.shoulder" };

function Bars({ rows, max, name }: { rows: { label: string; count: number }[]; max: number; name: string }) {
  const { t } = useLocale();
  if (rows.length === 0) return <p className="text-sm text-muted">{t("adm.i.noData")}</p>;
  return (
    <ul className="flex flex-col gap-2" aria-label={name}>
      {rows.map((r) => (
        <li key={r.label} className="flex flex-col gap-1">
          <div className="flex justify-between text-xs"><span className="font-semibold">{r.label}</span><span className="tabular-nums text-muted">{r.count}</span></div>
          <div className="h-2 rounded-full bg-surface-2">
            <div className="h-2 rounded-full bg-accent" style={{ width: `${max > 0 ? Math.round((r.count / max) * 100) : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function CountList({ items, map, name }: { items: Count[]; map: Record<string, MessageKey>; name: string }) {
  const { t } = useLocale();
  const max = Math.max(0, ...items.map((i) => i.count));
  const label = (key: string) => (map[key] ? t(map[key]) : key);
  return <Bars name={name} max={max} rows={items.map((i) => ({ label: label(i.key), count: i.count }))} />;
}

// Số liệu tổng hợp: phễu chuyển đổi, phân bố người dùng, vùng đau, lỗi chat và chụp ảnh. Không có tên hay email.
export function InsightsPanel() {
  const { t, locale } = useLocale();
  const [d, setD] = useState<Insights | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [kvMissing, setKvMissing] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [updated, setUpdated] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/admin/insights", { cache: "no-store" })
      .then((r) => r.json())
      .then((x: Insights & { error?: string; kvReady?: boolean; updatedAt?: string }) => {
        if (x.error) return setErr(x);
        if (x.kvReady === false) return setKvMissing(true);
        setUpdated(x.updatedAt ?? null);
        setD(x);
      })
      .catch(() => setLoadFailed(true));
  }, []);

  if (err) return <p className="text-sm text-danger">{errText(err, t)}</p>;
  if (kvMissing) return <p className="text-sm text-danger">{t("adm.i.kvMissing")}</p>;
  if (loadFailed) return <p className="text-sm text-danger">{t("adm.i.loadFail")}</p>;
  if (!d) return <Card>{t("adm.i.loading")}</Card>;

  const top = d.funnel[0]?.count ?? 0;
  const [w0, w1] = d.photoWeeks;
  const trend = (a: number | null, b: number | null) =>
    a === null || b === null ? "—" : b === a ? t("adm.i.trend.same") : b > a ? t("adm.i.trend.up", { n: b - a }) : t("adm.i.trend.down", { n: a - b });

  return (
    <section aria-label={t("adm.i.section")} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <SectionTitle>{t("adm.i.section")}</SectionTitle>
        {updated && (
          <span className="text-[11px] text-muted">
            {t("adm.i.updated", { time: new Date(updated).toLocaleTimeString(locale === "en" ? "en-US" : "vi-VN") })}
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h3 className="font-black">{t("adm.i.funnel.title")}</h3>
          <ul className="flex flex-col gap-3" aria-label={t("adm.i.funnel.title")}>
            {d.funnel.map((s, i) => {
              const prev = i === 0 ? s.count : d.funnel[i - 1].count;
              const pctTotal = top > 0 ? Math.round((s.count / top) * 100) : 0;
              const pctPrev = i === 0 ? null : prev > 0 ? Math.round((s.count / prev) * 100) : 0;
              return (
                <li key={s.labelKey} className="flex flex-col gap-1">
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-semibold">{t(s.labelKey, s.labelVars)}</span>
                    <span className="tabular-nums text-muted">
                      {s.count} · {t("adm.i.funnel.ofTotal", { pct: pctTotal })}
                      {pctPrev !== null ? ` · ${t("adm.i.funnel.ofPrev", { pct: pctPrev })}` : ""}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-surface-2">
                    <div className="h-3 rounded-full bg-accent" style={{ width: `${pctTotal}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="flex flex-col gap-4">
          <h3 className="font-black">{t("adm.i.segments.title")}</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-2"><SectionTitle>{t("adm.i.goal")}</SectionTitle><CountList items={d.goals} map={GOAL_LABEL} name={t("adm.i.goal")} /></div>
            <div className="flex flex-col gap-2"><SectionTitle>{t("adm.i.level")}</SectionTitle><CountList items={d.levels} map={LEVEL_LABEL} name={t("adm.i.level")} /></div>
            <div className="flex flex-col gap-2"><SectionTitle>{t("adm.i.freq")}</SectionTitle><CountList items={d.frequency} map={FREQ_LABEL} name={t("adm.i.freq")} /></div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h3 className="font-black">{t("adm.i.injuries.title")}</h3>
          <p className="text-xs text-muted">{t("adm.i.injuries.note")}</p>
          {d.injuries.length === 0 ? (
            <p className="text-sm text-muted">{t("adm.i.injuries.none")}</p>
          ) : (
            <ul className="flex flex-wrap gap-2" aria-label={t("adm.i.injuries.aria")}>
              {d.injuries.map((i) => (
                <li key={i.key} className="rounded-full border border-border bg-surface-2 px-3 py-1.5 text-sm font-bold">
                  {INJURY_LABEL[i.key] ? t(INJURY_LABEL[i.key]) : i.key} <span className="tabular-nums text-muted">· {i.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="flex flex-col gap-3">
          <h3 className="font-black">{t("adm.i.photo.title")}</h3>
          <div className="grid grid-cols-2 gap-3">
            <StatTile label={t("adm.i.photo.success", { label: t(w0.labelKey) })} value={w0.successPct !== null ? `${w0.successPct}%` : "—"} hint={t("adm.i.photo.count", { n: w0.photos })} />
            <StatTile label={t("adm.i.photo.success", { label: t(w1.labelKey) })} value={w1.successPct !== null ? `${w1.successPct}%` : "—"} hint={t("adm.i.photo.count", { n: w1.photos })} tone={w1.successPct !== null && w1.successPct < 80 ? "warn" : "accent"} />
          </div>
          <p className="text-sm text-muted">
            {t("adm.i.photo.timeNote", { a: w0.avgSec ?? "—", b: w1.avgSec ?? "—", trend: trend(w0.avgSec, w1.avgSec) })}
          </p>
        </Card>
      </div>

      <Card className="flex flex-col gap-3">
        <h3 className="font-black">{t("adm.i.errors.title")}</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th className="py-2 font-bold">{t("adm.i.col.day")}</th>
                <th className="py-2 text-right font-bold">{t("adm.i.col.chats")}</th>
                <th className="py-2 text-right font-bold">{t("adm.i.col.errors")}</th>
                <th className="py-2 text-right font-bold">{t("adm.i.col.rate")}</th>
              </tr>
            </thead>
            <tbody>
              {d.errorTrend.map((r) => (
                <tr key={r.date} className="border-t border-border">
                  <td className="py-2 tabular-nums">{r.date.slice(5)}</td>
                  <td className="py-2 text-right tabular-nums">{r.chats}</td>
                  <td className="py-2 text-right tabular-nums">{r.errors}</td>
                  <td className={`py-2 text-right font-bold tabular-nums ${r.errorPct !== null && r.errorPct >= 10 ? "text-warn" : ""}`}>{r.errorPct !== null ? `${r.errorPct}%` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}

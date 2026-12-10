"use client";

import { useState, useSyncExternalStore } from "react";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { EXERCISES } from "@/lib/pose/exercises";
import { EXERCISES as LIBRARY_EN } from "@/data/exercises";
import { chartPoints, formatDateTime } from "@/lib/progress/format";
import {
  currentStreak,
  formSeries,
  localDateKey,
  HISTORY_KEY,
  isSessionRecord,
  longestStreak,
  summarizeSession,
  topFaultsAcross,
  trainedDays,
  weekStatus,
  type SessionRecord,
} from "@/lib/progress/history";
import { loadOnboarding } from "@/lib/onboarding/onboarding";
import { estimateSessionKcal } from "@/lib/session/calories";
import { MuscleHeatmap } from "./MuscleHeatmap";
import { ChallengesPanel } from "./ChallengesPanel";
import { ShareCardPanel } from "./ShareCardPanel";
import { MistakesPanel } from "./MistakesPanel";
import { RecordsCard } from "./RecordsCard";
import { GoalsCard } from "./GoalsCard";
import { CardioCard } from "./CardioCard";
import { VolumeCard } from "./VolumeCard";
import { CorrectionsCard } from "./CorrectionsCard";
import { CalendarCard } from "./CalendarCard";
import { TempChangeCard } from "./TempChangeCard";
import { WeeklyReportCard } from "./WeeklyReportCard";
import { VideoReviewCard } from "./VideoReviewCard";
import { sessionAsText } from "@/lib/progress/copy-text";
import type { Feeling } from "@/lib/session/workout";
import { sessionsToCsv } from "@/lib/progress/csv";
import { BodyMetrics } from "./BodyMetrics";

const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);
const EMPTY: SessionRecord[] = [];
const CHART_W = 320;
const CHART_H = 120;

const FEELING_KEY: Record<Feeling, MessageKey> = { light: "pg.feeling.light", moderate: "pg.feeling.moderate", hard: "pg.feeling.hard" };

/** Vùng tô dưới đường biểu đồ: đường gốc cộng hai điểm đáy ở hai đầu. */
function areaPoints(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  const line = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const first = pts[0];
  const last = pts[pts.length - 1];
  return `${line} ${last.x},${CHART_H - 8} ${first.x},${CHART_H - 8}`;
}

// Ngày hôm nay chỉ tính trong trình duyệt. Lúc prerender trả về null để không đọc giờ hiện tại khi build.
const subscribeNoop = () => () => {};
const todayKeyClient = () => localDateKey(new Date());
const todayKeyServer = () => null;

export function ProgressApp() {
  const { t } = useLocale();
  const [history] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY);
  const todayKey = useSyncExternalStore(subscribeNoop, todayKeyClient, todayKeyServer);
  if (todayKey === null) {
    return <PageHeader eyebrow={t("pg.header.eyebrow")} title={t("pg.header.title")} description={t("pg.header.loading")} />;
  }
  const [y, m, d] = todayKey.split("-").map(Number);
  const now = new Date(y, m - 1, d, 12);
  const days = trainedDays(history);
  const streak = currentStreak(days, now);
  const best = longestStreak(days);
  const week = weekStatus(days, now);
  const series = formSeries(history, 15);
  const faults = topFaultsAcross(history, 3);
  const hasHistory = history.length > 0;

  return (
    <>
      <PageHeader eyebrow={t("pg.header.eyebrow")} title={t("pg.header.title")} description={t("pg.header.desc")} />
      <div className="flex flex-col gap-10 p-5 md:p-8">
        <Section id="tong-quan" title={t("pg.sec.overview")} hint={t("pg.sec.overview.hint")}>
          {hasHistory ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Card className="flex flex-col gap-1 border-accent/30 bg-gradient-to-br from-accent/25 via-zinc-900/70 to-zinc-900/70 shadow-[0_0_30px_rgba(198,255,0,0.12)]">
                  <div className="text-xs font-bold uppercase tracking-wider text-muted">{t("pg.streak")}</div>
                  <div className="text-4xl font-black text-accent">{streak}<span className="text-base text-muted"> {t("pg.dayUnit")}</span></div>
                </Card>
                <Card className="flex flex-col gap-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-muted">{t("pg.best")}</div>
                  <div className="text-4xl font-black">{best}<span className="text-base text-muted"> {t("pg.dayUnit")}</span></div>
                </Card>
              </div>

              <Card className="flex flex-col gap-3">
                <div className="font-bold">{t("pg.week")}</div>
                <div className="grid grid-cols-7 gap-1.5">
                  {week.map((d) => (
                    <div key={d.key} className="flex flex-col items-center gap-1">
                      <span className="text-[11px] text-muted">{t(d.labelKey)}</span>
                      <span
                        className={`flex h-10 w-full items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                          d.done ? "border-accent bg-accent text-accent-ink shadow-[0_0_14px_rgba(198,255,0,0.35)]" : "border-border text-muted"
                        } ${d.isToday ? "ring-2 ring-accent/50" : ""}`}
                        aria-label={`${t(d.labelKey)} ${d.done ? t("pg.week.done") : t("pg.week.notDone")}`}
                      >
                        {d.done ? "✓" : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <ChallengesPanel sessions={history} now={now} />
            </>
          ) : (
            <Card className="flex flex-col items-center gap-4 py-10 text-center">
              <ProgressRing value={0} max={1} size={104} stroke={9}>
                <span className="text-xl font-black">0</span>
              </ProgressRing>
              <div className="text-lg font-black">{t("pg.empty.title")}</div>
              <p className="max-w-xs text-sm text-muted">{t("pg.empty.desc")}</p>
              <Link href="/coach" className="rounded-full bg-accent px-5 py-3 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.3)]">
                {t("pg.empty.cta")}
              </Link>
            </Card>
          )}
        </Section>

        <Section id="form" title={t("pg.sec.form")} hint={t("pg.sec.form.hint")}>
          <Card className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <div className="font-bold">{t("pg.chart.title")}</div>
              <div className="text-xs text-muted">{t("pg.chart.recent", { n: series.length })}</div>
            </div>
            {series.length < 2 ? (
              <p className="text-sm text-muted">{t("pg.chart.needTwo")}</p>
            ) : (
              <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="h-auto w-full" role="img" aria-label={t("pg.chart.aria")}>
                <defs>
                  <linearGradient id="formFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c6ff00" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#c6ff00" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polygon points={areaPoints(chartPoints(series.map((p) => p.pct), CHART_W, CHART_H))} fill="url(#formFill)" />
                <line x1="8" y1="8" x2={CHART_W - 8} y2="8" stroke="currentColor" strokeOpacity="0.15" />
                <line x1="8" y1={CHART_H - 8} x2={CHART_W - 8} y2={CHART_H - 8} stroke="currentColor" strokeOpacity="0.15" />
                <polyline
                  fill="none"
                  stroke="#c6ff00"
                  strokeWidth="2.5"
                  points={chartPoints(series.map((p) => p.pct), CHART_W, CHART_H).map((p) => `${p.x},${p.y}`).join(" ")}
                />
                {chartPoints(series.map((p) => p.pct), CHART_W, CHART_H).map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#c6ff00" />
                ))}
              </svg>
            )}
            <div className="flex justify-between text-xs text-muted">
              <span>0%</span>
              <span>100%</span>
            </div>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="font-bold">{t("pg.faults.title")}</div>
            {faults.length === 0 ? (
              <p className="text-sm text-muted">{t("pg.faults.none")}</p>
            ) : (
              <ol className="flex flex-col gap-2 text-sm">
                {faults.map((f, i) => (
                  <li key={`${f.exercise}-${f.id}`} className="flex justify-between gap-3">
                    <span>
                      {i + 1}. {EXERCISES[f.exercise].name}: {f.label}
                    </span>
                    <span className="tabular-nums text-muted">{t("pg.faults.count", { n: f.count })}</span>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <MistakesPanel />
          <CorrectionsCard sessions={history} />
          <VideoReviewCard />
        </Section>

        <Section id="lich-su" title={t("pg.sec.history")} hint={t("pg.sec.history.hint")}>
          <CalendarCard sessions={history} todayKey={todayKey} />
          {todayKey && <TempChangeCard todayKey={todayKey} />}
          {todayKey && <WeeklyReportCard todayKey={todayKey} history={history} />}
          <RecordsCard sessions={history} />
          <GoalsCard sessions={history} />
          <VolumeCard sessions={history} todayKey={todayKey} />
          <CardioCard />
          {hasHistory && <ShareCardPanel sessions={history} now={now} />}
          <RecentSessions sessions={history} />
        </Section>

        <Section id="co-the" title={t("pg.sec.body")} hint={t("pg.sec.body.hint")}>
          <MuscleHeatmap sessions={history} todayKey={todayKey} />
          <BodyMetrics todayKey={todayKey} />
        </Section>
      </div>
    </>
  );
}

function RecentSessions({ sessions }: { sessions: readonly SessionRecord[] }) {
  const { t, locale } = useLocale();
  const recent = [...sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  // Cân nặng từ bảng hỏi để ước tính calo. Chưa có thì không hiện calo.
  const weightKg = loadOnboarding()?.weightKg ?? null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("pg.recent.title")}</h3>
        {sessions.length > 0 && (
          <button type="button" onClick={() => downloadCsv(sessions)} className="rounded-full border border-border px-3 py-1.5 text-xs font-bold text-muted hover:text-text">
            {t("pg.recent.csv")}
          </button>
        )}
      </div>
      {recent.length === 0 ? (
        <p className="text-sm text-muted">{t("pg.recent.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {recent.map((s) => {
            const sum = summarizeSession(s);
            return (
              <li key={s.id}>
                <details className="rounded-2xl border border-border bg-surface p-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                    <div>
                      <div className="font-bold">{formatDateTime(s.startedAt)}</div>
                      <div className="text-xs text-muted">
                        {t("pg.recent.sets", { n: s.sets.length, pct: sum.formPct })}
                        {(() => {
                          const kcal = estimateSessionKcal(s, weightKg);
                          return kcal === null ? null : <span> · {t("pg.recent.kcal", { kcal })}</span>;
                        })()}
                      </div>
                    </div>
                    <div className="text-right text-sm font-black tabular-nums">
                      {sum.validTotal}/{sum.attemptTotal}
                    </div>
                  </summary>
                  <CopyButton text={sessionAsText(s)} />
                  <ul className="mt-3 flex flex-col divide-y divide-border text-sm">
                    {s.sets.map((set, i) => (
                      <li key={i} className="flex items-center justify-between gap-3 py-2">
                        <span>
                          {t("pg.set.label", { name: locale === "en" ? (LIBRARY_EN.find((x) => x.id === set.exercise)?.nameEn ?? EXERCISES[set.exercise].name) : EXERCISES[set.exercise].name, n: set.setNumber })}
                          <span className="block text-xs text-muted">
                            {set.feeling ? t(FEELING_KEY[set.feeling]) : t("pg.set.noFeeling")}
                            {set.weightKg ? ` · ${set.weightKg} kg` : ""}
                            {set.rir !== null && set.rir !== undefined ? ` · RIR ${set.rir}` : ""}
                          </span>
                        </span>
                        <span className="tabular-nums">
                          {set.validReps}/{set.totalAttempts}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// Tải lịch sử dạng CSV về máy để mở bằng Excel hoặc Google Sheets
function downloadCsv(sessions: readonly SessionRecord[]) {
  const blob = new Blob([sessionsToCsv(sessions)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `gymcoach-lich-su-${localDateKey(new Date())}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// Sao chép tóm tắt buổi tập vào bộ nhớ tạm để dán đi nơi khác
function CopyButton({ text }: { text: string }) {
  const { t } = useLocale();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          setDone(false);
        }
      }}
      className="mt-3 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-muted hover:text-text"
    >
      {done ? t("pg.copy.done") : t("pg.copy.summary")}
    </button>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";
import { EXERCISES } from "@/lib/pose/exercises";
import {
  DAILY_KEY,
  ENERGY_VALUES,
  entryFor,
  isDailyEntryList,
  manualTrainedDates,
  patchEntry,
  suggestsShortVersion,
  type DailyEntry,
  type Energy,
} from "@/lib/daily/entries";
import { freeDates, isMoves, moveSession, scheduledSessions, type Moves, type ScheduledSession, MOVES_KEY } from "@/lib/daily/schedule";
import { shortVersion, SHORT_MINUTES } from "@/lib/daily/short";
import { addDays } from "@/lib/program/calendar";
import { isProgram, PROGRAM_KEY, programDayRoutine, type Program } from "@/lib/program/program";
import { formatDayLabel, rangeLabel, weekDates, dayStatus, type DayStatus } from "@/lib/home/week-strip";
import { HISTORY_KEY, isSessionRecord, localDateKey, summarizeSession, type SessionRecord } from "@/lib/progress/history";
import { isRoutineList, ROUTINES_KEY, type Routine } from "@/lib/routine/routine";

const EMPTY_HISTORY: SessionRecord[] = [];
const EMPTY_ENTRIES: DailyEntry[] = [];
const EMPTY_ROUTINES: Routine[] = [];
const EMPTY_MOVES: Moves = {};
const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);
const isProgramOrNull = (v: unknown): v is Program | null => v === null || isProgram(v);
const isMovesValue = (v: unknown): v is Moves => isMoves(v);
const noopSubscribe = () => () => {};

const STATUS_DOT: Record<DayStatus, string> = {
  done: "bg-accent",
  planned: "bg-accent/45 ring-1 ring-accent/60",
  missed: "bg-warn",
  rest: "bg-muted",
  none: "bg-border",
};
const STATUS_TEXT: Record<DayStatus, MessageKey | null> = {
  done: "today.status.done",
  planned: "today.status.planned",
  missed: "today.status.missed",
  rest: "today.status.rest",
  none: null,
};
const WD_KEYS: MessageKey[] = ["today.wd.0", "today.wd.1", "today.wd.2", "today.wd.3", "today.wd.4", "today.wd.5", "today.wd.6"];
const ENERGY_KEY: Record<Energy, MessageKey> = { low: "today.energy.low", ok: "today.energy.ok", high: "today.energy.high" };

/** Trang Hôm nay: dải lịch 7 ngày, thẻ chính theo ngày đang chọn, ghi nhanh, dời buổi và phiên bản 10 phút. */
export function TodayPanel() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const today = useSyncExternalStore(noopSubscribe, () => localDateKey(new Date()), () => "");
  const [program] = useStoredValue<Program | null>(PROGRAM_KEY, isProgramOrNull, null);
  const [history] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY_HISTORY);
  const [entries, setEntries] = useStoredValue<DailyEntry[]>(DAILY_KEY, isDailyEntryList, EMPTY_ENTRIES);
  const [moves, setMoves] = useStoredValue<Moves>(MOVES_KEY, isMovesValue, EMPTY_MOVES);
  const [routines, setRoutines] = useStoredValue<Routine[]>(ROUTINES_KEY, isRoutineList, EMPTY_ROUTINES);
  const [offset, setOffset] = useState(0);
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [showLog, setShowLog] = useState(false);
  const [durationText, setDurationText] = useState("");
  const [moveTo, setMoveTo] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!today) {
    return <div className="h-64 animate-pulse rounded-3xl bg-surface-2" aria-hidden />;
  }

  const dates = weekDates(today, offset);
  const statusLabel = (st: DayStatus) => {
    const k = STATUS_TEXT[st];
    return k ? t(k) : "";
  };
  const selected = pickedDate ?? today;
  const sessions = scheduledSessions(program, moves);
  const byDate = new Map<string, ScheduledSession[]>();
  for (const s of sessions) byDate.set(s.date, [...(byDate.get(s.date) ?? []), s]);

  const historyOn = (date: string) => history.filter((r) => localDateKey(new Date(r.startedAt)) === date);
  const manualDone = manualTrainedDates(entries);
  const restDates = new Set(entries.filter((e) => e.restDay).map((e) => e.date));
  const statusOf = (date: string): DayStatus =>
    dayStatus(date, today, {
      done: historyOn(date).length > 0 || manualDone.has(date),
      planned: byDate.has(date),
      rest: restDates.has(date),
    });

  const selectedEntry = entryFor(entries, selected);
  const selectedHistory = historyOn(selected);
  const selectedSessions = byDate.get(selected) ?? [];
  const nextSession = sessions.find((s) => s.date > selected) ?? null;
  const totals = selectedHistory.reduce(
    (acc, r) => {
      const t = summarizeSession(r);
      return { valid: acc.valid + t.validTotal, attempts: acc.attempts + t.attemptTotal };
    },
    { valid: 0, attempts: 0 },
  );
  const formPct = totals.attempts > 0 ? Math.round((totals.valid / totals.attempts) * 100) : 0;

  const saveEntry = (patch: Partial<Omit<DailyEntry, "date">>) => setEntries(patchEntry(entries, selected, patch));

  const openRoutine = (routine: Routine) => {
    setRoutines([...routines.filter((x) => x.id !== routine.id), routine]);
    router.push(`/coach?routine=${encodeURIComponent(routine.id)}`);
  };

  const startSession = (s: ScheduledSession, short: boolean) => {
    if (!program) return;
    const base = programDayRoutine(program, s.week, s.day);
    if (!short) return openRoutine(base);
    const items = shortVersion(program.weeks[s.week].days[s.day].items);
    openRoutine({ ...base, id: `${base.id}-short`, name: `${base.name} · ${t("today.minutes", { n: SHORT_MINUTES })}`, items: items.map(({ exercise, sets, target, restSec }) => ({ exercise, sets, target, restSec })) });
  };

  const moveSelected = (s: ScheduledSession, date: string) => {
    if (!date) return;
    if (freeDates(sessions, [date]).length === 0 && date !== s.date) {
      setNotice(t("today.notice.conflict", { day: formatDayLabel(date, locale) }));
      return;
    }
    setMoves(moveSession(moves, s.id, date, s.originalDate));
    setMoveTo(null);
    setNotice(t("today.notice.moved", { label: s.label, day: formatDayLabel(date, locale) }));
    setPickedDate(date);
  };

  const commitDuration = () => {
    const n = Number(durationText);
    if (!Number.isInteger(n) || n < 1 || n > 300) {
      setNotice(t("today.notice.durationRange"));
      return;
    }
    saveEntry({ durationMin: n });
    setDurationText("");
    setNotice(t("today.notice.durationSaved"));
  };

  const suggestShort = suggestsShortVersion(selectedEntry?.energy ?? null);
  const freeAfter = freeDates(sessions, [addDays(selected, 1), addDays(selected, 2)]);

  return (
    <section aria-label={t("today.section")} className="flex flex-col gap-4">
      <div className="rounded-3xl border border-border bg-surface p-4 md:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-bold">{t("today.week.title")}</div>
            <div className="text-xs text-muted">{rangeLabel(dates)}</div>
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label={t("today.prevWeek")} onClick={() => setOffset(offset - 1)} className="tap-target rounded-xl border border-border px-3 font-bold">‹</button>
            <button type="button" aria-label={t("today.nextWeek")} onClick={() => setOffset(offset + 1)} className="tap-target rounded-xl border border-border px-3 font-bold">›</button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5 md:gap-2">
          {dates.map((date, i) => {
            const st = statusOf(date);
            const isSel = date === selected;
            const dayNum = Number(date.split("-")[2]);
            return (
              <button
                key={date}
                type="button"
                aria-pressed={isSel}
                aria-label={`${t(WD_KEYS[i])} ${dayNum}${statusLabel(st) ? `, ${statusLabel(st)}` : ""}`}
                onClick={() => {
                  setPickedDate(date);
                  setMoveTo(null);
                  setNotice(null);
                }}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-2.5 transition-colors ${
                  isSel ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"
                }`}
              >
                <span className="text-[11px] font-bold opacity-80">{t(WD_KEYS[i])}</span>
                <span className="text-lg font-black leading-none md:text-xl">{dayNum}</span>
                <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${isSel ? "bg-accent-ink" : STATUS_DOT[st]}`} />
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          <span>● {t("today.status.planned")}</span>
          <span>● {t("today.status.done")}</span>
          <span>● {t("today.status.missed")}</span>
          <span>● {t("today.status.rest")}</span>
        </div>
      </div>

      {notice && <div role="status" className="rounded-2xl bg-surface-2 px-4 py-3 text-sm">{notice}</div>}

      <SelectedDayCard
        selected={selected}
        today={today}
        program={program}
        sessions={selectedSessions}
        restDay={selectedEntry?.restDay ?? false}
        historyCount={selectedHistory.length}
        totals={totals}
        formPct={formPct}
        manualMinutes={selectedEntry?.durationMin ?? null}
        energy={selectedEntry?.energy ?? null}
        nextSession={nextSession}
        suggestShort={suggestShort}
        moveTo={moveTo}
        setMoveTo={setMoveTo}
        onStart={(s, short) => startSession(s, short)}
        onMove={(s, d) => moveSelected(s, d)}
        freeAfter={freeAfter}
      />

      <div className="rounded-3xl border border-border bg-surface p-4 md:p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold">{t("today.log.title")}</div>
            <div className="text-xs text-muted">{t("today.log.desc")}</div>
          </div>
          <button type="button" onClick={() => setShowLog(!showLog)} aria-expanded={showLog} className="tap-target rounded-xl border border-border px-4 text-sm font-bold">
            {showLog ? t("today.log.close") : t("today.log.open")}
          </button>
        </div>
        {showLog && (
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <div className="mb-2 text-xs font-bold text-muted">{t("today.log.energy")}</div>
              <div className="grid grid-cols-3 gap-2">
                {ENERGY_VALUES.map((e: Energy) => (
                  <button
                    key={e}
                    type="button"
                    aria-pressed={selectedEntry?.energy === e}
                    onClick={() => saveEntry({ energy: e })}
                    className={`tap-target rounded-xl border px-2 py-2 text-sm font-bold ${selectedEntry?.energy === e ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"}`}
                  >
                    {t(ENERGY_KEY[e])}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                aria-pressed={selectedEntry?.restDay ?? false}
                onClick={() => saveEntry({ restDay: !(selectedEntry?.restDay ?? false) })}
                className={`tap-target rounded-xl border px-4 text-sm font-bold ${selectedEntry?.restDay ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"}`}
              >
                {t("today.log.restDay")}
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="manual-duration" className="text-xs font-bold text-muted">
                {t("today.log.duration")}{selectedEntry?.durationMin ? ` · ${t("today.log.durationNow", { n: selectedEntry.durationMin })}` : ""}
              </label>
              <div className="flex gap-2">
                <input
                  id="manual-duration"
                  inputMode="numeric"
                  value={durationText}
                  onChange={(e) => setDurationText(e.target.value.replace(/\D/g, ""))}
                  placeholder={selectedEntry?.durationMin ? String(selectedEntry.durationMin) : t("today.log.placeholder")}
                  className="tap-target min-w-0 flex-1 rounded-xl border border-border bg-surface-2 px-3 text-base outline-none focus:border-accent"
                />
                <button type="button" onClick={commitDuration} className="tap-target rounded-xl bg-accent px-5 text-sm font-black text-accent-ink">
                  {selectedEntry?.durationMin ? t("today.log.edit") : t("today.log.save")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function SelectedDayCard(props: {
  selected: string;
  today: string;
  program: Program | null;
  sessions: ScheduledSession[];
  restDay: boolean;
  historyCount: number;
  totals: { valid: number; attempts: number };
  formPct: number;
  manualMinutes: number | null;
  energy: Energy | null;
  nextSession: ScheduledSession | null;
  suggestShort: boolean;
  moveTo: string | null;
  setMoveTo: (d: string | null) => void;
  onStart: (s: ScheduledSession, short: boolean) => void;
  onMove: (s: ScheduledSession, date: string) => void;
  freeAfter: string[];
}) {
  const { t, locale } = useLocale();
  const { selected, today } = props;
  const label = selected === today ? t("today.todayLabel") : formatDayLabel(selected, locale);

  if (props.historyCount > 0 || props.manualMinutes !== null) {
    return (
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("today.result.eyebrow", { label })}</div>
        <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
          <Stat label={t("today.stat.sessions")} value={String(props.historyCount)} />
          <Stat label={t("today.stat.reps")} value={String(props.totals.valid)} />
          <Stat label={t("today.stat.form")} value={props.totals.attempts ? `${props.formPct}%` : "—"} />
          <Stat label={t("today.stat.duration")} value={props.manualMinutes !== null ? t("today.minutes", { n: props.manualMinutes }) : "—"} />
        </div>
        {props.energy && <div className="text-sm text-muted">{t("today.energyLine", { level: t(ENERGY_KEY[props.energy]) })}</div>}
        <NextLine next={props.nextSession} />
      </div>
    );
  }

  if (props.restDay) {
    return (
      <div className="flex flex-col gap-2 rounded-3xl border border-border bg-surface p-5">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("today.restDay.eyebrow", { label })}</div>
        <p className="text-base font-semibold">{t("today.restDay.body")}</p>
        <NextLine next={props.nextSession} />
      </div>
    );
  }

  if (props.sessions.length > 0) {
    return (
      <div className="flex flex-col gap-4">
        {props.sessions.map((s) => {
          const day = props.program!.weeks[s.week].days[s.day];
          const names = day.items.map((i) => EXERCISES[i.exercise].name).join(" · ");
          return (
            <div key={s.id} className="flex flex-col gap-4 rounded-3xl bg-ink-strong p-5 text-accent-ink md:p-6">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-cta">
                {t("today.session.eyebrow", { week: s.week + 1 })}{s.date !== s.originalDate ? ` · ${t("today.session.moved")}` : ""}
              </div>
              <h2 className="text-2xl font-black leading-tight md:text-3xl">{s.label}</h2>
              <p className="text-sm opacity-80">
                {names} · {t("today.session.about", { n: day.estimatedMinutes })}
              </p>
              {props.suggestShort && (
                <p className="rounded-xl bg-white/10 px-3 py-2 text-sm">{t("today.short.hint", { n: SHORT_MINUTES })}</p>
              )}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => props.onStart(s, false)} className="tap-target rounded-full bg-cta px-5 text-sm font-black text-cta-ink">
                  {t("today.session.start")}
                </button>
                <button type="button" onClick={() => props.onStart(s, true)} className="tap-target rounded-full border border-white/40 px-5 text-sm font-bold">
                  {t("today.short.button", { n: SHORT_MINUTES })}
                </button>
                <button type="button" onClick={() => props.setMoveTo(props.moveTo === s.id ? null : s.id)} className="tap-target rounded-full border border-white/40 px-5 text-sm font-bold">
                  {t("today.session.move")}
                </button>
              </div>
              {props.moveTo === s.id && (
                <div className="flex flex-col gap-2 rounded-2xl bg-white/10 p-3 text-sm">
                  <label htmlFor={`move-${s.id}`} className="font-bold">{t("today.session.pickEmpty")}</label>
                  <div className="flex flex-wrap gap-2">
                    {props.freeAfter.map((d) => (
                      <button key={d} type="button" onClick={() => props.onMove(s, d)} className="tap-target rounded-xl bg-cta px-3 text-sm font-bold text-cta-ink">
                        {formatDayLabel(d, locale)}
                      </button>
                    ))}
                  </div>
                  <input id={`move-${s.id}`} type="date" onChange={(e) => props.onMove(s, e.target.value)} className="tap-target rounded-xl px-3 text-sm text-text" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="relative flex flex-col gap-3 overflow-hidden rounded-3xl bg-ink-strong p-5 text-accent-ink md:p-6">
      {/* Ảnh tập luyện ánh sáng ấm: đặt file tại public/images/hero-training.jpg. Thiếu file thì nền xanh rêu vẫn hiện. */}
      <div className="relative flex flex-col gap-3">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-cta">{t("today.plan.eyebrow", { label })}</div>
      <h2 className="text-2xl font-black leading-tight md:text-3xl">
        {props.program ? t("today.plan.noSession") : t("today.plan.pick")}
      </h2>
      <p className="text-sm opacity-80">
        {props.program ? t("today.plan.freeText") : t("today.plan.setupText")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/lo-trinh" className="tap-target inline-flex items-center rounded-full bg-cta px-5 text-sm font-black text-cta-ink">
          {props.program ? t("today.plan.viewPlan") : t("today.plan.setup")}
        </Link>
        <Link href="/coach" className="tap-target inline-flex items-center rounded-full border border-white/40 px-5 text-sm font-bold">
          {t("today.plan.tryCoach")}
        </Link>
      </div>
      <NextLine next={props.nextSession} />
      </div>
    </div>
  );
}

function NextLine({ next }: { next: ScheduledSession | null }) {
  const { t, locale } = useLocale();
  if (!next) return null;
  return <div className="text-sm opacity-80">{t("today.nextLine", { label: next.label, day: formatDayLabel(next.date, locale) })}</div>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="text-lg font-black">{value}</div>
    </div>
  );
}

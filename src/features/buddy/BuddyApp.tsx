"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { translateApiMessage } from "@/lib/i18n/api-messages";
import type { MessageKey } from "@/lib/i18n/messages";
import { GOALS, type Goal } from "@/lib/session/plan";
import type { FitnessLevel } from "@/lib/onboarding/onboarding";
import { BUDDY_AREA_MAX, type BuddyProfile } from "@/lib/buddy/match";

interface Suggestion {
  email: string;
  name: string;
  goal: Goal;
  level: FitnessLevel;
  area: string;
  score: number;
}
interface InboxItem {
  from: string;
  name: string;
  status: "pending" | "accepted" | "declined";
}
interface Payload {
  profile: BuddyProfile | null;
  suggestions: Suggestion[];
  inbox: InboxItem[];
  pairs: { email: string; name: string }[];
  error?: string;
}

const LEVEL_KEY: Record<FitnessLevel, MessageKey> = { beginner: "buddy.lvl.beginner", intermediate: "buddy.lvl.intermediate", advanced: "buddy.lvl.advanced" };
const GOAL_KEY: Record<Goal, MessageKey> = { base: "buddy.goal.base", fatloss: "buddy.goal.fatloss", muscle: "buddy.goal.muscle" };
const LEVELS: FitnessLevel[] = ["beginner", "intermediate", "advanced"];

// Gym buddy: chỉ người đã bật tham gia mới được gợi ý. Chỉ hiện tên, mục tiêu, trình độ và khu vực chung chung.
export function BuddyApp() {
  const { t } = useLocale();
  const [data, setData] = useState<Payload | null>(null);
  const [optIn, setOptIn] = useState(false);
  const [goal, setGoal] = useState<Goal>("base");
  const [level, setLevel] = useState<FitnessLevel>("beginner");
  const [area, setArea] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(() =>
    fetch("/api/buddy", { cache: "no-store" })
      .then((r) => r.json() as Promise<Payload>)
      .then((d) => {
        // Lỗi (chưa đăng nhập, chưa kết nối kho dữ liệu) trả về { error } không có danh sách, không được gán vào data
        if (d.error || !Array.isArray(d.inbox)) {
          setMsg(d.error ? translateApiMessage(d.error, t) : t("buddy.loadError"));
          return;
        }
        setData(d);
        if (d.profile) {
          setOptIn(d.profile.optIn);
          setGoal(d.profile.goal);
          setLevel(d.profile.level);
          setArea(d.profile.area);
        }
      })
      .catch(() => setMsg(t("buddy.loadError"))), [t]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    setMsg(null);
    const r = await fetch("/api/buddy", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ optIn, goal, level, area }) });
    const d = (await r.json()) as { error?: string };
    setMsg(d.error ? translateApiMessage(d.error, t) : t("buddy.saved"));
    if (!d.error) load();
  };

  const send = async (email: string) => {
    const r = await fetch("/api/buddy/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: email }) });
    const d = (await r.json()) as { error?: string };
    setMsg(d.error ? translateApiMessage(d.error, t) : t("buddy.sent"));
  };

  const respond = async (from: string, accept: boolean) => {
    const r = await fetch("/api/buddy/respond", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from, accept }) });
    const d = (await r.json()) as { error?: string };
    setMsg(d.error ? translateApiMessage(d.error, t) : accept ? t("buddy.accepted") : t("buddy.declined"));
    if (!d.error) load();
  };

  return (
    <>
      <PageHeader title={t("nav.buddy")} description={t("buddy.desc")} />
      <div className="grid gap-6 p-5 md:grid-cols-2 md:p-8">
        <Card className="flex flex-col gap-4">
          <h2 className="font-black">{t("buddy.profile")}</h2>
          <button
            type="button"
            aria-pressed={optIn}
            onClick={() => setOptIn(!optIn)}
            className={`tap-target rounded-xl border px-4 text-sm font-bold ${optIn ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"}`}
          >
            {optIn ? t("buddy.optOn") : t("buddy.optOff")}
          </button>
          <label className="flex flex-col gap-1 text-sm">
            {t("buddy.goal")}
            <select value={goal} onChange={(e) => setGoal(e.target.value as Goal)} className="tap-target rounded-xl border border-border bg-surface-2 px-3">
              {(Object.keys(GOALS) as Goal[]).map((g) => (
                <option key={g} value={g}>{t(GOAL_KEY[g])}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            {t("buddy.level")}
            <select value={level} onChange={(e) => setLevel(e.target.value as FitnessLevel)} className="tap-target rounded-xl border border-border bg-surface-2 px-3">
              {LEVELS.map((l) => (
                <option key={l} value={l}>{t(LEVEL_KEY[l])}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            {t("buddy.area")}
            <input value={area} maxLength={BUDDY_AREA_MAX} onChange={(e) => setArea(e.target.value)} placeholder={t("buddy.areaPlaceholder")} className="tap-target rounded-xl border border-border bg-surface-2 px-3" />
          </label>
          <p className="text-xs text-muted">{t("buddy.privacy")}</p>
          <button type="button" onClick={save} className="tap-target rounded-xl bg-cta font-bold text-cta-ink">{t("buddy.save")}</button>
          {msg && <p role="status" className="text-sm text-accent">{msg}</p>}
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <h2 className="font-black">{t("buddy.inbox")}</h2>
            {data?.inbox.filter((r) => r.status === "pending").length ? (
              data.inbox.filter((r) => r.status === "pending").map((r) => (
                <div key={r.from} className="flex items-center justify-between gap-2 rounded-xl bg-surface-2 p-3">
                  <span className="font-bold">{r.name}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => respond(r.from, true)} className="tap-target rounded-xl bg-accent px-3 text-sm font-bold text-accent-ink">{t("buddy.accept")}</button>
                    <button type="button" onClick={() => respond(r.from, false)} className="tap-target rounded-xl border border-border px-3 text-sm font-bold">{t("buddy.decline")}</button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">{t("buddy.noInbox")}</p>
            )}
          </Card>

          <Card className="flex flex-col gap-3">
            <h2 className="font-black">{t("buddy.pairs")}</h2>
            {data?.pairs.length ? (
              <ul className="flex flex-col gap-2 text-sm">
                {data.pairs.map((p) => <li key={p.email} className="font-bold">{p.name}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-muted">{t("buddy.noPairs")}</p>
            )}
          </Card>
        </div>

        <Card className="flex flex-col gap-3 md:col-span-2">
          <h2 className="font-black">{t("buddy.suggestions")}</h2>
          {!optIn || !data?.profile?.optIn ? (
            <p className="text-sm text-muted">{t("buddy.needOptIn")}</p>
          ) : data.suggestions.length === 0 ? (
            <p className="text-sm text-muted">{t("buddy.noSuggestions")}</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {data.suggestions.map((s) => (
                <li key={s.email} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-2 p-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-black">{s.name}</span>
                    <span className="text-xs text-muted">{t(GOAL_KEY[s.goal])} · {t(LEVEL_KEY[s.level])}{s.area ? ` · ${s.area}` : ""}</span>
                  </div>
                  <button type="button" onClick={() => send(s.email)} className="tap-target shrink-0 rounded-xl bg-cta px-4 text-sm font-bold text-cta-ink">{t("buddy.invite")}</button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

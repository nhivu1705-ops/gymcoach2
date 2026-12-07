"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";
import { writeJSON } from "@/lib/storage";
import { localDateKey, trainedDays, type SessionRecord } from "@/lib/progress/history";
import { DEFAULT_REMINDER, formatTime, isReminderPref, parseTime, REMINDER_KEY, reminderState, type ReminderPref } from "@/lib/reminder/reminder";

const DAY_KEYS: MessageKey[] = ["rem.day.0", "rem.day.1", "rem.day.2", "rem.day.3", "rem.day.4", "rem.day.5", "rem.day.6"];

// Nhắc giờ tập. Khi đang mở app, tới giờ mà hôm nay chưa tập thì hiện thông báo trong app,
// và gửi thông báo trình duyệt nếu người dùng đã cho phép. Trình duyệt đóng thì không nhắc được.
export function ReminderCard({ sessions }: { sessions: readonly SessionRecord[] }) {
  const { t } = useLocale();
  const [pref, setPref] = useStoredValue<ReminderPref>(REMINDER_KEY, isReminderPref, DEFAULT_REMINDER);
  const [now, setNow] = useState<Date | null>(null);
  // Thẻ chỉ render sau khi trang đã ở trình duyệt (ProgressApp chờ todayKey), nên đọc quyền ngay được
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(() =>
    typeof Notification === "undefined" ? "unsupported" : Notification.permission,
  );
  const [timeInput, setTimeInput] = useState<string | null>(null);
  const notifiedFor = useRef<string | null>(null);

  // Cập nhật mỗi phút. Lần đầu chạy sau một tick để không gọi setState ngay trong effect.
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const trained = now ? trainedDays(sessions).has(localDateKey(now)) : false;
  const state = now ? reminderState(pref, now, trained) : "off";

  // Thông báo trình duyệt đúng một lần mỗi ngày
  useEffect(() => {
    if (!now || state !== "due" || perm !== "granted") return;
    const key = localDateKey(now);
    if (notifiedFor.current === key) return;
    notifiedFor.current = key;
    try {
      new Notification("GymCoach", { body: t("rem.notifBody") });
    } catch {
      /* một số trình duyệt di động không cho tạo thông báo từ trang */
    }
  }, [now, state, perm, t]);

  const save = (next: ReminderPref) => {
    setPref(next);
    writeJSON(REMINDER_KEY, next);
  };

  const askPermission = async () => {
    if (typeof Notification === "undefined") return;
    setPerm(await Notification.requestPermission());
  };

  const toggleDay = (d: number) => {
    const days = pref.days.includes(d) ? pref.days.filter((x) => x !== d) : [...pref.days, d].sort();
    save({ ...pref, days });
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("rem.title")}</div>
          <p className="mt-1 text-sm text-muted">{t("rem.desc")}</p>
        </div>
        <input
          type="checkbox"
          role="switch"
          aria-label={t("rem.toggleAria")}
          aria-checked={pref.enabled}
          checked={pref.enabled}
          onChange={(e) => save({ ...pref, enabled: e.target.checked })}
          className="mt-1 h-5 w-9 shrink-0 accent-[var(--color-accent)]"
        />
      </div>

      {state === "due" && <p role="status" className="rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-sm font-bold text-accent">{t("rem.due")}</p>}
      {state === "waiting" && <p className="text-sm text-muted">{t("rem.waiting", { time: formatTime(pref.hour, pref.minute) })}</p>}
      {state === "done" && <p className="text-sm text-ok">{t("rem.done")}</p>}

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-muted">
          {t("rem.time")}
          <input
            type="time"
            value={timeInput ?? formatTime(pref.hour, pref.minute)}
            onChange={(e) => {
              setTimeInput(e.target.value);
              const t = parseTime(e.target.value);
              if (t) {
                save({ ...pref, hour: t.hour, minute: t.minute });
                setTimeInput(null);
              }
            }}
            className="rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm text-text"
          />
        </label>
      </div>

      <div role="group" aria-label={t("rem.daysAria")} className="flex flex-wrap gap-2">
        {DAY_KEYS.map((key, d) => {
          const on = pref.days.includes(d);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => toggleDay(d)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold ${on ? "border-accent bg-accent text-accent-ink" : "border-white/10 text-muted"}`}
            >
              {t(key)}
            </button>
          );
        })}
      </div>

      <div className="text-xs text-muted">
        {perm === "unsupported" && t("rem.perm.unsupported")}
        {perm === "granted" && t("rem.perm.granted")}
        {perm === "denied" && t("rem.perm.denied")}
        {perm === "default" && (
          <button type="button" onClick={askPermission} className="font-bold text-accent hover:underline">
            {t("rem.perm.ask")}
          </button>
        )}
      </div>
    </Card>
  );
}

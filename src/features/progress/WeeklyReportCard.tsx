"use client";

import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { useStoredValue } from "@/hooks/useStoredValue";
import { BODY_KEY, isBodyList, type BodyEntry } from "@/lib/body/body";
import { weeklyReportFor } from "@/lib/report/weekly-input";
import type { WeekSuggestion } from "@/lib/report/weekly";
import type { SessionRecord } from "@/lib/progress/history";
import type { MessageKey } from "@/lib/i18n/i18n";

const EMPTY_BODY: BodyEntry[] = [];

const SUGGESTION_KEY: Record<WeekSuggestion, MessageKey> = {
  add_session: "wr.sug.add_session",
  hold_calories: "wr.sug.hold_calories",
  review_weight_trend: "wr.sug.review_weight_trend",
  keep_going: "wr.sug.keep_going",
};

/** Báo cáo tuần: số buổi, rep chuẩn và gợi ý. Gợi ý chỉ hiển thị, không tự đổi kế hoạch. */
export function WeeklyReportCard({ todayKey, history }: { todayKey: string; history: readonly SessionRecord[] }) {
  const [body] = useStoredValue<BodyEntry[]>(BODY_KEY, isBodyList, EMPTY_BODY);
  const { t } = useLocale();
  const report = weeklyReportFor(todayKey, history, body);

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-sm font-bold">{t("wr.title")}</div>
        <div className="text-xs text-muted">{t("wr.desc")}</div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-xs text-muted">{t("wr.sessions")}</div>
          <div className="text-xl font-black">{report.sessions}</div>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-xs text-muted">{t("wr.reps")}</div>
          <div className="text-xl font-black">{report.totalValidReps}</div>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-xs text-muted">{t("wr.weight")}</div>
          <div className="text-xl font-black">{report.weightChangeKg === null ? "—" : `${report.weightChangeKg > 0 ? "+" : ""}${report.weightChangeKg} kg`}</div>
        </div>
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {report.suggestions.map((s) => (
          <li key={s} className="rounded-xl border border-border bg-surface px-3 py-2">
            {t(SUGGESTION_KEY[s])}
          </li>
        ))}
      </ul>
    </Card>
  );
}

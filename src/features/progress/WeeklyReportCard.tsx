"use client";

import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { BODY_KEY, isBodyList, type BodyEntry } from "@/lib/body/body";
import { weeklyReportFor } from "@/lib/report/weekly-input";
import type { WeekSuggestion } from "@/lib/report/weekly";
import type { SessionRecord } from "@/lib/progress/history";

const EMPTY_BODY: BodyEntry[] = [];

const SUGGESTION_TEXT: Record<WeekSuggestion, string> = {
  add_session: "Tuần này còn ít buổi. Thử thêm một buổi để đủ nhịp.",
  hold_calories: "Calo lệch xa mục tiêu. Xem lại khẩu phần trước khi đổi gì khác.",
  review_weight_trend: "Cân nặng gần như không đổi. Theo dõi thêm vài tuần trước khi đổi calo.",
  keep_going: "Tuần đều đặn. Giữ nhịp này.",
};

/** Báo cáo tuần: số buổi, rep chuẩn và gợi ý. Gợi ý chỉ hiển thị, không tự đổi kế hoạch. */
export function WeeklyReportCard({ todayKey, history }: { todayKey: string; history: readonly SessionRecord[] }) {
  const [body] = useStoredValue<BodyEntry[]>(BODY_KEY, isBodyList, EMPTY_BODY);
  const report = weeklyReportFor(todayKey, history, body);

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-sm font-bold">Báo cáo tuần</div>
        <div className="text-xs text-muted">Từ thứ Hai đến Chủ nhật của tuần này. Gợi ý chỉ để tham khảo, lịch tập không tự đổi.</div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-xs text-muted">Buổi tập</div>
          <div className="text-xl font-black">{report.sessions}</div>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-xs text-muted">Rep chuẩn</div>
          <div className="text-xl font-black">{report.totalValidReps}</div>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-xs text-muted">Cân nặng đổi</div>
          <div className="text-xl font-black">{report.weightChangeKg === null ? "—" : `${report.weightChangeKg > 0 ? "+" : ""}${report.weightChangeKg} kg`}</div>
        </div>
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {report.suggestions.map((s) => (
          <li key={s} className="rounded-xl border border-border bg-surface px-3 py-2">
            {SUGGESTION_TEXT[s]}
          </li>
        ))}
      </ul>
    </Card>
  );
}

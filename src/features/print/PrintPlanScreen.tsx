"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { useStoredValue } from "@/hooks/useStoredValue";
import { buildPrintPlan } from "@/lib/session/print-plan";
import { GOALS, type Goal } from "@/lib/session/plan";

const GOAL_KEY = "gymcoach.goal.v1";
const isGoal = (v: unknown): v is Goal => typeof v === "string" && v in GOALS;

// Kế hoạch tuần để in hoặc lưu PDF. Chỉ phần .print-area được in (xem globals.css).
export function PrintPlanScreen() {
  const { t } = useLocale();
  const [goal] = useStoredValue<Goal>(GOAL_KEY, isGoal, "base");
  const days = buildPrintPlan(goal);
  return (
    <>
      <div className="print:hidden">
        <PageHeader
          eyebrow="Lịch tập"
          title="Kế hoạch tuần"
          description={`Mục tiêu: ${GOALS[goal].label}. Bấm in rồi chọn "Lưu dưới dạng PDF" nếu muốn lưu file.`}
          action={
            <button type="button" onClick={() => window.print()} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink">
              In / lưu PDF
            </button>
          }
        />
      </div>
      <div className="print-area flex flex-col gap-4 p-5 md:p-8">
        <div className="hidden print:block">
          <h1 className="text-xl font-black">GymCoach · Kế hoạch tuần · {GOALS[goal].label}</h1>
        </div>
        {days.map((d) => (
          <section key={d.weekday} className="break-inside-avoid rounded-2xl border border-white/[0.08] bg-card p-4 print:border-black/20 print:bg-white print:text-black">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-black">{t(d.weekday)} · {t(d.focus)}</h2>
              <span className="text-xs text-muted print:text-black/60">≈ {d.minutes} phút</span>
            </div>
            {d.rows.length === 0 ? (
              <p className="mt-2 text-sm text-muted print:text-black/60">Nghỉ.</p>
            ) : (
              <table className="mt-3 w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted print:text-black/60">
                    <th className="py-1 font-bold">Bài</th>
                    <th className="py-1 font-bold">Hiệp</th>
                    <th className="py-1 font-bold">Mục tiêu</th>
                    <th className="py-1 font-bold">Nghỉ</th>
                  </tr>
                </thead>
                <tbody>
                  {d.rows.map((r) => (
                    <tr key={r.name} className="border-t border-white/[0.06] print:border-black/10">
                      <td className="py-1.5">{r.name}</td>
                      <td className="py-1.5 tabular-nums">{r.sets}</td>
                      <td className="py-1.5 tabular-nums">{r.target} {r.unit}</td>
                      <td className="py-1.5 tabular-nums">{r.restSec}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ))}
      </div>
    </>
  );
}

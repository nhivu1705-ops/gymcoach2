"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { correctionTips } from "@/lib/coach/corrections";
import type { SessionRecord } from "@/lib/progress/history";
import { useLocale } from "@/features/i18n/LocaleProvider";

// Các lỗi form hay gặp nhất, kèm câu nhắc và bài sửa lỗi để tập thêm
export function CorrectionsCard({ sessions }: { sessions: readonly SessionRecord[] }) {
  const { t: tr } = useLocale();
  const tips = correctionTips(sessions, 3);
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{tr("cor.title")}</div>
        <p className="mt-1 text-sm text-muted">{tr("cor.desc")}</p>
      </div>
      {tips.length === 0 ? (
        <p className="text-sm text-muted">{tr("cor.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {tips.map((t) => (
            <li key={`${t.exercise}-${t.faultId}`} className="flex flex-col gap-2 rounded-2xl border border-white/[0.08] bg-surface-2 p-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-bold">{t.exerciseName}: {t.label}</span>
                <span className="text-xs text-danger tabular-nums">{tr("prog.faults.count", { n: t.count })}</span>
              </div>
              <p className="text-sm text-muted">{tr("cor.cue", { cue: t.cue })}</p>
              <p className="text-sm">{tr("cor.drill", { drill: t.drillName, why: tr(t.why) })}</p>
              <Link href={`/coach?exercise=${t.drill}`} className="w-fit rounded-full border border-accent/60 px-4 py-2 text-sm font-bold text-accent hover:bg-accent/10">
                {tr("cor.practice", { drill: t.drillName })}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { BEGINNER_PLAN } from "@/data/beginner-plan";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { exerciseNameFor } from "@/features/i18n/exerciseName";
import type { ExerciseId } from "@/lib/pose/exercises";

// Lộ trình cho người mới: bài dễ trước, bấm vào bài để xem cách làm và lỗi thường gặp.
export function BeginnerPlan() {
  const { t, locale } = useLocale();
  return (
    <Card className="flex flex-col gap-5 p-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-black">{t("lib.plan.title")}</h2>
        <p className="text-sm text-muted">{t("lib.plan.desc")}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {BEGINNER_PLAN.map((week) => (
          <div key={week.n} className="flex flex-col gap-3 rounded-2xl border border-border p-4">
            <h3 className="text-sm font-black text-accent">{t("lib.plan.week", { n: week.n })}</h3>
            <ol className="flex flex-col gap-3">
              {week.items.map((item, i) => (
                <li key={item.exerciseId} className="flex flex-col gap-1 text-sm">
                  <div className="flex gap-2">
                    <span className="font-black text-muted">{i + 1}.</span>
                    <Link href={`/library/${item.exerciseId}`} className="font-semibold underline underline-offset-2">
                      {exerciseNameFor(item.exerciseId as ExerciseId, locale)}
                    </Link>
                  </div>
                  {item.easierId && (
                    <span className="ml-5 text-xs text-muted">
                      {t("lib.plan.easier", { name: exerciseNameFor(item.easierId as ExerciseId, locale) })}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </Card>
  );
}

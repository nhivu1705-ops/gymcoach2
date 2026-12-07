import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PoseFigure } from "@/features/library/PoseFigure";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { LIBRARY_BANNER_SRC } from "@/data/library-banner";

// Hành trình 4 bước: khách chỉ cần biết bước tiếp theo, không phải xem hết tính năng.
const JOURNEY = [
  { key: "j1", exercise: "squat" },
  { key: "j2", exercise: "pushup" },
  { key: "j3", exercise: "glute-bridge" },
  { key: "j4", exercise: "plank" },
] as const;

export function LandingPage() {
  const { t } = useLocale();
  return (
    <div className="flex flex-col gap-12 p-5 md:p-10">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">{t("landing.hero1")}</h1>
          <p className="max-w-lg text-lg text-muted">{t("landing.hero2")}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/auth?signup=1" className="tap-target inline-flex items-center rounded-full bg-cta px-6 text-base font-black text-cta-ink">
              {t("landing.j1.cta")}
            </Link>
            <Link href="/auth" className="tap-target inline-flex items-center rounded-full border border-border px-6 text-base font-bold text-text">
              {t("landing.login")}
            </Link>
            <Link href="/library" className="tap-target inline-flex items-center rounded-full px-6 text-base font-bold text-muted underline underline-offset-4">
              {t("landing.browse")}
            </Link>
          </div>
          <div>
            <Link href="/library#lib-plan" className="text-sm font-bold text-accent underline underline-offset-4">
              {t("landing.plan")}
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {JOURNEY.map((j) => (
            <div key={j.key} className="flex items-center justify-center rounded-3xl border border-border bg-surface p-4">
              <PoseFigure exerciseId={j.exercise} label={t(`landing.${j.key}.title`)} compact />
            </div>
          ))}
        </div>
      </section>

      {/* Ảnh trang trí, alt rỗng vì không mang thông tin. Dùng img thường vì ảnh tĩnh đã nén trong public/. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LIBRARY_BANNER_SRC} alt="" className="block w-full rounded-3xl border border-border object-cover" />

      <ol className="grid gap-4 md:grid-cols-4">
        {JOURNEY.map((j, i) => (
          <li key={j.key}>
            <Card className="flex h-full flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-black text-accent-ink">{i + 1}</span>
                {i === 0 && <span className="text-xs font-bold text-muted">{t("landing.j1.time")}</span>}
              </div>
              <h2 className="font-black">{t(`landing.${j.key}.title`)}</h2>
              <p className="text-sm text-muted">{t(`landing.${j.key}.text`)}</p>
              {i === 0 && (
                <Link href="/auth?signup=1" className="mt-auto w-fit rounded-full bg-cta px-4 py-2 text-sm font-black text-cta-ink">
                  {t("landing.j1.cta")}
                </Link>
              )}
            </Card>
          </li>
        ))}
      </ol>

      <p className="text-xs text-muted">{t("landing.disclaimer")}</p>
    </div>
  );
}

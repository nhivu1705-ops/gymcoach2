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

// Bố cục giống trang Hôm nay: thanh trên cùng, banner full-width, hàng thẻ bên dưới
export function LandingPage() {
  const { t } = useLocale();
  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-surface/90 py-3 pl-5 pr-16 backdrop-blur-xl md:px-8">
        <span className="text-sm font-bold">{t("landing.badge")}</span>
        <Link href="/auth" className="tap-target inline-flex items-center text-sm font-bold text-accent">
          {t("landing.login")}
        </Link>
      </div>
      <div className="flex flex-col gap-10 p-5 md:p-8">
        <section aria-label={t("landing.hero1")} className="relative overflow-hidden rounded-3xl bg-ink-strong text-accent-ink">
          <div aria-hidden className="absolute inset-0 bg-cover bg-right" style={{ backgroundImage: `url(${LIBRARY_BANNER_SRC})` }} />
          <div aria-hidden className="absolute inset-0 bg-linear-to-r from-ink-strong via-ink-strong/85 to-ink-strong/10" />
          <div className="relative flex min-h-72 flex-col justify-center gap-5 p-6 md:min-h-96 md:max-w-2xl md:p-10">
            <h1 className="text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">{t("landing.hero1")}</h1>
            <p className="max-w-lg text-base opacity-80 md:text-lg">{t("landing.hero2")}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/auth?signup=1" className="tap-target inline-flex items-center rounded-full bg-cta px-6 text-base font-black text-cta-ink">
                {t("landing.j1.cta")}
              </Link>
              <Link href="/auth" className="tap-target inline-flex items-center rounded-full border border-white/40 px-6 text-base font-bold">
                {t("landing.login")}
              </Link>
              <Link href="/library" className="tap-target inline-flex items-center text-base font-bold underline underline-offset-4 opacity-90">
                {t("landing.browse")}
              </Link>
            </div>
            <div>
              <Link href="/library#lib-plan" className="text-sm font-bold text-cta underline underline-offset-4">
                {t("landing.plan")}
              </Link>
            </div>
          </div>
        </section>

        <ol className="grid gap-4 md:grid-cols-4">
          {JOURNEY.map((j, i) => (
            <li key={j.key}>
              <Card className="flex h-full flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-black text-accent-ink">{i + 1}</span>
                  {i === 0 && <span className="text-xs font-bold text-muted">{t("landing.j1.time")}</span>}
                </div>
                <div className="flex items-center justify-center rounded-2xl border border-border bg-surface p-3">
                  <PoseFigure exerciseId={j.exercise} label={t(`landing.${j.key}.title`)} compact />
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
    </>
  );
}

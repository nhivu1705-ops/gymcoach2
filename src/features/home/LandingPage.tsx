import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PoseFigure } from "@/features/library/PoseFigure";
import { EXERCISES } from "@/data/exercises";
import { useLocale } from "@/features/i18n/LocaleProvider";

const AI_COUNT = EXERCISES.filter((e) => e.aiSupported).length;

export function LandingPage() {
  const { t } = useLocale();
  const features = [
    { title: t("landing.f1.title"), text: t("landing.f1.text") },
    { title: t("landing.f2.title"), text: t("landing.f2.text", { total: EXERCISES.length, ai: AI_COUNT }) },
    { title: t("landing.f3.title"), text: t("landing.f3.text") },
    { title: t("landing.f4.title"), text: t("landing.f4.text") },
  ];
  const steps = [t("landing.step1"), t("landing.step2"), t("landing.step3")];
  return (
    <div className="flex flex-col gap-12 p-5 md:p-10">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <span className="w-fit rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">{t("landing.badge")}</span>
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
            {t("landing.title1")}
            <br />
            <span className="text-accent">{t("landing.title2")}</span>
          </h1>
          <p className="max-w-lg text-base text-muted">{t("landing.lead")}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/auth?signup=1" className="rounded-full bg-accent px-6 py-3.5 text-base font-black text-accent-ink shadow-[0_0_30px_rgba(198,255,0,0.3)]">
              {t("landing.start")}
            </Link>
            <Link href="/auth" className="rounded-full border border-white/15 px-6 py-3.5 text-base font-bold text-text transition-colors hover:border-white/30">
              {t("landing.login")}
            </Link>
          </div>
          <p className="text-xs text-muted">{t("landing.signupNote")}</p>
        </div>

        <div className="relative flex items-center justify-center gap-4">
          <div className="absolute inset-0 -z-10 rounded-full bg-accent/10 blur-3xl" aria-hidden />
          <Card className="flex flex-col items-center gap-2 p-6">
            <PoseFigure exerciseId="squat" label="Squat" compact />
            <span className="text-sm font-bold">Squat</span>
          </Card>
          <Card className="mt-10 flex flex-col items-center gap-2 p-6">
            <PoseFigure exerciseId="pushup" label={t("landing.pushup")} compact />
            <span className="text-sm font-bold">{t("landing.pushup")}</span>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {features.map((f) => (
          <Card key={f.title} className="flex flex-col gap-2">
            <h2 className="font-black">{f.title}</h2>
            <p className="text-sm text-muted">{f.text}</p>
          </Card>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{t("landing.stepsTitle")}</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s}>
              <Card className="flex h-full gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-black text-accent-ink">{i + 1}</span>
                <p className="text-sm">{s}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <p className="text-xs text-muted">
        {t("landing.disclaimer")}
      </p>
    </div>
  );
}

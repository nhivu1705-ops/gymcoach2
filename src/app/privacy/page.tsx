"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { useLocale } from "@/features/i18n/LocaleProvider";

export default function PrivacyPage() {
  const { t } = useLocale();
  return (
    <>
      <PageHeader title={t("privacy.title")} description={t("privacy.desc")} />
      <div className="flex flex-col gap-4 p-5 md:p-8 text-sm leading-6 text-text">
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">{t("privacy.cam.h")}</h2>
          <p>{t("privacy.cam.p")}</p>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">{t("privacy.data.h")}</h2>
          <p>{t("privacy.data.p")}</p>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">{t("privacy.ai.h")}</h2>
          <p>{t("privacy.ai.p")}</p>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">{t("privacy.buddy.h")}</h2>
          <p>{t("privacy.buddy.p")}</p>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="font-bold">{t("privacy.loc.h")}</h2>
          <p>{t("privacy.loc.p")}</p>
        </section>
      </div>
    </>
  );
}

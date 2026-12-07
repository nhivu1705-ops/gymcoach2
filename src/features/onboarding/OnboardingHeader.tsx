"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { useLocale } from "@/features/i18n/LocaleProvider";

// Tách thành client component để trang route giữ nguyên dạng server component.
export function OnboardingHeader() {
  const { t } = useLocale();
  return <PageHeader eyebrow={t("ob.header.eyebrow")} title={t("ob.header.title")} description={t("ob.header.desc")} />;
}

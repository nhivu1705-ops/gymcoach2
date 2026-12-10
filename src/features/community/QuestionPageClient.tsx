"use client";

import { useSearchParams } from "next/navigation";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { QuestionView } from "./QuestionView";

export function QuestionPageClient() {
  const { t } = useLocale();
  const id = useSearchParams().get("id") ?? "";
  if (!id) return <div className="p-8 text-sm text-muted">{t("cm.missingId")}</div>;
  return <QuestionView id={id} />;
}

"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { gymSearchUrl, GYM_AREA_MAX } from "@/lib/gyms/maps";
import { useLocale } from "@/features/i18n/LocaleProvider";

// Không lưu khu vực vào máy: người dùng nhập lại mỗi lần, và link mở trực tiếp Google Maps.
export function GymFinder() {
  const { t } = useLocale();
  const [area, setArea] = useState("");
  const url = gymSearchUrl(area);

  return (
    <>
      <PageHeader title={t("gym.title")} description={t("gym.desc")} />
      <div className="flex flex-col gap-6 p-5 md:p-8">
        <Card className="flex flex-col gap-4">
          <label htmlFor="gym-area" className="text-sm font-bold">
            {t("gym.label")}
          </label>
          <input
            id="gym-area"
            value={area}
            maxLength={GYM_AREA_MAX}
            onChange={(e) => setArea(e.target.value)}
            placeholder={t("gym.ph")}
            className="tap-target rounded-xl border border-border bg-surface-2 px-4 text-text placeholder:text-muted"
          />
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-target inline-flex items-center justify-center rounded-xl bg-cta px-4 font-bold text-cta-ink"
            >
              {t("gym.open")}
            </a>
          ) : (
            <p className="text-sm text-muted">{t("gym.hint")}</p>
          )}
        </Card>
        <p className="text-xs text-muted">{t("gym.note")}</p>
      </div>
    </>
  );
}

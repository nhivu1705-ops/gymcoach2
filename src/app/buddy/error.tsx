"use client";

import { useLocale } from "@/features/i18n/LocaleProvider";

// Màn lỗi riêng cho Gym buddy: hiện mã lỗi để dễ tìm nguyên nhân, thay vì trang lỗi chung của Next.js.
export default function BuddyError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col gap-4 p-5 md:p-8">
      <h2 className="text-xl font-black">{t("error.title")}</h2>
      <p className="text-sm text-muted">{t("error.desc")}</p>
      {error.digest && <p className="text-xs text-muted">{t("error.code", { code: error.digest })}</p>}
      <button type="button" onClick={reset} className="tap-target self-start rounded-xl bg-cta px-5 font-bold text-cta-ink">
        {t("error.retry")}
      </button>
    </div>
  );
}

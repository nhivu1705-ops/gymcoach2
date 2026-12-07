"use client";

import { useLocale } from "@/features/i18n/LocaleProvider";

// Màn lỗi chung cho mọi route không có error.tsx riêng. Chỉ hiện mã lỗi (digest) chứ không hiện message thô,
// vì message của lỗi JS thường là tiếng Anh kỹ thuật và có thể lộ chi tiết nội bộ.
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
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

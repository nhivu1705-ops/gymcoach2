"use client";

import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { Exercise } from "@/types/exercise";
import { LIBRARY_BANNER_SRC } from "@/data/library-banner";

// Tiêu đề trang thư viện. Là component client để đọc ngôn ngữ, còn trang cha vẫn là server component.
export function LibraryPageHeader({ aiCount }: { aiCount: number }) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
      eyebrow={t("lib.page.eyebrow")}
      title={t("lib.page.title")}
      description={t("lib.page.desc")}
      action={
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted">
            {t("lib.page.aiCount", { n: aiCount })}
          </span>
          <Link href="#tu-tao-buoi-tap" className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)]">
            {t("lib.page.addRoutine")}
          </Link>
        </div>
      }
      />
      {/* Ảnh chỉ để trang trí nên alt rỗng. Dùng img thường vì ảnh tĩnh đã nén sẵn trong public/. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LIBRARY_BANNER_SRC} alt="" className="block w-full rounded-2xl border border-border object-cover" />
    </div>
  );
}

// Tiêu đề trang chi tiết: tên chính theo ngôn ngữ đang chọn, tên còn lại hiện ở mô tả nếu khác
export function ExerciseHeader({ exercise }: { exercise: Exercise }) {
  const { t, locale } = useLocale();
  const title = locale === "en" ? exercise.nameEn : exercise.nameVi;
  const other = locale === "en" ? exercise.nameVi : exercise.nameEn;
  const description = other.trim().toLowerCase() !== title.trim().toLowerCase() ? other : undefined;
  return <PageHeader eyebrow={t("lib.detail.eyebrow")} title={title} description={description} />;
}

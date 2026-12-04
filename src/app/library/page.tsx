import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { LibraryBrowser } from "@/features/library/LibraryBrowser";
import { RoutineBuilder } from "@/features/routine/RoutineBuilder";
import { EXERCISES } from "@/data/exercises";
import { PlateCalculator } from "@/features/library/PlateCalculator";

export default function LibraryPage() {
  const aiCount = EXERCISES.filter((e) => e.aiSupported).length;
  return (
    <>
      <PageHeader
        eyebrow="Bài tập"
        title="Thư Viện"
        description="Bài tập theo nhóm cơ và mức độ, kèm hướng dẫn và lỗi thường gặp. Bài có nhãn AI có thể tập ngay với camera."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/10 bg-card px-3 py-1.5 text-xs font-semibold text-muted">
              {aiCount} bài hỗ trợ AI
            </span>
            <Link href="#tu-tao-buoi-tap" className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(16,185,129,0.25)]">
              + Tự tạo buổi tập
            </Link>
          </div>
        }
      />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <PlateCalculator />
        <LibraryBrowser exercises={EXERCISES} />
        <div id="tu-tao-buoi-tap" className="mt-8 scroll-mt-6">
          <RoutineBuilder library={EXERCISES} />
        </div>
      </div>
    </>
  );
}

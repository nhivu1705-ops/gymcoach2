import { PageHeader } from "@/components/ui/PageHeader";
import { LibraryBrowser } from "@/features/library/LibraryBrowser";
import { RoutineBuilder } from "@/features/routine/RoutineBuilder";
import { EXERCISES } from "@/data/exercises";

export default function LibraryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Bài tập"
        title="Thư Viện"
        description="Bài tập theo nhóm cơ và mức độ, kèm hướng dẫn và lỗi thường gặp. Bài có nhãn AI có thể tập ngay với camera."
      />
      <div className="p-5 md:p-8">
        <LibraryBrowser exercises={EXERCISES} />
        <div className="mt-8">
          <RoutineBuilder library={EXERCISES} />
        </div>
      </div>
    </>
  );
}

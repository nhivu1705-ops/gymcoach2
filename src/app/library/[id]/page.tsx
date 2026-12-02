import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { EXERCISES } from "@/data/exercises";
import { ExerciseDetail } from "@/features/library/ExerciseDetail";


export function generateStaticParams() {
  return EXERCISES.map((e) => ({ id: e.id }));
}

// Đọc params là dữ liệu động, đặt trong Suspense để trang vẫn hiển thị ngay
export default function ExercisePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <ExerciseContent params={params} />
    </Suspense>
  );
}

async function ExerciseContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const exercise = EXERCISES.find((e) => e.id === id);
  if (!exercise) notFound();
  return (
    <>
      <PageHeader
        eyebrow="Chi tiết bài tập"
        title={exercise.nameVi}
        description={exercise.nameEn.trim().toLowerCase() !== exercise.nameVi.trim().toLowerCase() ? exercise.nameEn : undefined}
      />
      <div className="p-5 md:p-8">
        <ExerciseDetail exercise={exercise} />
      </div>
    </>
  );
}

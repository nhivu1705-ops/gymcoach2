import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ExerciseHeader } from "@/features/library/LibraryHeader";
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
      <ExerciseHeader exercise={exercise} />
      <div className="p-5 md:p-8">
        <ExerciseDetail exercise={exercise} />
      </div>
    </>
  );
}

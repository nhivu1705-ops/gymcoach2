import { Suspense } from "react";
import { CoachApp } from "@/features/coach/CoachApp";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";

// /coach?exercise=squat mở sẵn bài từ thư viện; /coach?routine=<id> mở buổi tập đã lưu.
// searchParams là dữ liệu động, đặt trong Suspense để phần còn lại vẫn prerender.
export default function CoachPage({ searchParams }: { searchParams: Promise<{ exercise?: string | string[]; routine?: string | string[] }> }) {
  return (
    <Suspense fallback={null}>
      <CoachWithParams searchParams={searchParams} />
    </Suspense>
  );
}

async function CoachWithParams({ searchParams }: { searchParams: Promise<{ exercise?: string | string[]; routine?: string | string[] }> }) {
  const { exercise, routine } = await searchParams;
  const initial = typeof exercise === "string" && exercise in EXERCISES ? (exercise as ExerciseId) : undefined;
  const routineId = typeof routine === "string" ? routine : undefined;
  return <CoachApp initialExercise={initial} routineId={routineId} />;
}

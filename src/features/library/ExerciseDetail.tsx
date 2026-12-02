import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { DIFFICULTY_LABEL } from "@/data/exercises";
import { PoseFigure } from "./PoseFigure";
import type { Exercise } from "@/types/exercise";

export function ExerciseDetail({ exercise }: { exercise: Exercise }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <Card className="flex flex-col items-center gap-3">
        <PoseFigure exerciseId={exercise.id} label={exercise.nameVi} />
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
          <span className="rounded-md border border-border px-2 py-0.5 text-muted">{DIFFICULTY_LABEL[exercise.difficulty]}</span>
          <span className="rounded-md border border-border px-2 py-0.5 text-muted">
            {exercise.equipment.length ? exercise.equipment.join(", ") : "Không cần dụng cụ"}
          </span>
        </div>
        <p className="text-sm text-muted">{exercise.summary}</p>
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">Cơ chính</div>
            <div>{exercise.primary.join(", ")}</div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">Cơ phụ</div>
            <div>{exercise.secondary.join(", ")}</div>
          </div>
        </div>
      </Card>

      {exercise.aiSupported ? (
        <Link
          href={`/coach?exercise=${exercise.id}`}
          className="rounded-2xl bg-accent px-5 py-4 text-center text-base font-black text-accent-ink"
        >
          Tập ngay với AI
        </Link>
      ) : (
        <div
          aria-disabled="true"
          className="rounded-2xl border border-border bg-surface px-5 py-4 text-center text-base font-bold text-muted"
        >
          Sắp hỗ trợ AI
        </div>
      )}

      <Card>
        <h2 className="mb-3 font-bold">Hướng dẫn từng bước</h2>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
          {exercise.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </Card>

      <Card className="border-danger/40">
        <h2 className="mb-3 font-bold text-danger">Lỗi thường gặp</h2>
        <ul className="flex flex-col gap-2 text-sm">
          {exercise.mistakes.map((m) => (
            <li key={m} className="flex gap-2">
              <span aria-hidden="true" className="text-danger">•</span>
              <span>{m}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Link href="/library" className="text-center text-sm font-semibold text-muted hover:text-text">
        ← Quay lại thư viện
      </Link>
    </div>
  );
}

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { DIFFICULTY_LABEL } from "@/data/exercises";
import { demoVideoFor } from "@/data/demo-videos";
import { FIGURES } from "@/data/figures";
import { EXERCISES as AI_EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { GOALS, HOLD_TARGET_SEC, isHoldExercise } from "@/lib/session/plan";
import { PoseFigure } from "./PoseFigure";
import type { Exercise } from "@/types/exercise";

// Liều gợi ý theo mục tiêu nền tảng, dùng chung cho mọi bài
function prescriptionOf(exercise: Exercise) {
  const base = GOALS.base;
  const isHold = exercise.aiSupported && exercise.id in AI_EXERCISES && isHoldExercise(exercise.id as ExerciseId);
  return {
    sets: base.sets,
    value: isHold ? HOLD_TARGET_SEC.base : base.targetReps,
    unit: isHold ? "giây" : "rep",
    restSec: base.restSec,
  };
}

export function ExerciseDetail({ exercise }: { exercise: Exercise }) {
  const rx = prescriptionOf(exercise);
  const hasFigure = exercise.id in FIGURES;
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-5 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col gap-5">
        <Card className="bg-grid flex flex-col items-center gap-3 overflow-hidden p-6">
          {hasFigure ? (
            <PoseFigure exerciseId={exercise.id} label={exercise.nameVi} />
          ) : (
            <div className="flex h-40 w-40 items-center justify-center rounded-full border border-white/10 text-5xl font-black text-muted">
              {exercise.nameVi.charAt(0).toUpperCase()}
            </div>
          )}
        </Card>

        {demoVideoFor(exercise.id) && (
          <Card className="flex flex-col gap-3">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Video mẫu</div>
            <p className="text-sm text-muted">{demoVideoFor(exercise.id)!.note}</p>
            {demoVideoFor(exercise.id)!.src && (
              <video
                src={demoVideoFor(exercise.id)!.src}
                controls
                playsInline
                preload="metadata"
                aria-label={`Video mẫu bài ${exercise.nameVi}`}
                className="w-full rounded-xl bg-black"
              />
            )}
            {demoVideoFor(exercise.id)!.viewUrl && (
              <a
                href={demoVideoFor(exercise.id)!.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-accent px-4 py-2.5 text-center text-sm font-bold text-accent transition-colors hover:bg-accent/10"
              >
                Xem video mẫu trên Canva
              </a>
            )}
          </Card>
        )}

        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-muted">
              <span aria-hidden className={`h-2 w-2 rounded-full ${exercise.difficulty === "basic" ? "bg-ok" : exercise.difficulty === "intermediate" ? "bg-warn" : "bg-danger"}`} />
              {DIFFICULTY_LABEL[exercise.difficulty]}
            </span>
            <span className="rounded-full border border-white/10 px-2.5 py-1 text-muted">
              {exercise.equipment.length ? exercise.equipment.join(", ") : "Không cần dụng cụ"}
            </span>
          </div>
          <p className="text-sm text-muted">{exercise.summary}</p>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Hiệp" value={`${rx.sets}`} />
            <Stat label={rx.unit === "rep" ? "Rep" : "Giữ"} value={`${rx.value}${rx.unit === "giây" ? "s" : ""}`} />
            <Stat label="Nghỉ" value={`${rx.restSec}s`} />
          </div>
          <p className="text-xs text-muted">Liều gợi ý cho mục tiêu Nền tảng. Đổi mục tiêu ở trang Tập để xem liều khác.</p>
        </Card>

        {exercise.aiSupported ? (
          <Link href={`/coach?exercise=${exercise.id}`} className="rounded-2xl bg-accent px-5 py-4 text-center text-base font-black text-accent-ink shadow-[0_0_24px_rgba(16,185,129,0.25)]">
            Tập ngay với AI
          </Link>
        ) : (
          <div aria-disabled="true" className="rounded-2xl border border-white/10 bg-card px-5 py-4 text-center text-base font-bold text-muted">
            Sắp hỗ trợ AI
          </div>
        )}

        <Link href="/library" className="text-center text-sm font-semibold text-muted hover:text-text">
          ← Quay lại thư viện
        </Link>
      </div>

      <div className="flex flex-col gap-5">
        <Card className="flex flex-col gap-4">
          <h2 className="font-black">Cách thực hiện</h2>
          <ol className="flex flex-col gap-3">
            {exercise.steps.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-black text-accent">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="flex flex-col gap-3 border-danger/30">
          <h2 className="font-black text-danger">Lỗi thường gặp</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {exercise.mistakes.map((m) => (
              <li key={m} className="flex gap-2">
                <span aria-hidden="true" className="text-danger">•</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">Cơ chính</div>
            <div className="mt-1">{exercise.primary.join(", ")}</div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">Cơ phụ</div>
            <div className="mt-1">{exercise.secondary.join(", ")}</div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-surface-2 px-3 py-3 text-center">
      <div className="text-xs text-muted">{label}</div>
      <div className="text-xl font-black">{value}</div>
    </div>
  );
}

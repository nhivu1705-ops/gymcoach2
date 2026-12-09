"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { checkCalibration } from "@/lib/pose/calibration";
import { measureAll } from "@/lib/pose/metrics";
import { createPoseSmoother } from "@/lib/pose/smoothing";
import { evaluateForm, type FormCheckResult } from "@/lib/pose/formCheck";
import { INITIAL_FORM_STABILITY, stepFormStability, type FormStabilityState } from "@/lib/pose/formStability";
import type { Landmarks } from "@/lib/pose/landmarks";
import { exerciseNameFor } from "@/features/i18n/exerciseName";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { drawSkeleton } from "./draw";
import { SourcePicker } from "./SourcePicker";
import type { SourceChoice } from "./CameraStage";
import { usePoseLandmarker } from "./useMediaPipe";
import { useVideoSource } from "./useVideoSource";

const IDS = Object.keys(EXERCISES) as ExerciseId[];
const HUD_INTERVAL_MS = 200;

// Chế độ kiểm tra kỹ thuật: không đếm rep, chỉ báo tư thế đang đúng hay cần sửa.
// Mọi quyết định (đã thấy đủ khớp chưa, có lỗi gì) nằm trong lib/pose; component chỉ vẽ và hiển thị.
export function FormCheckApp() {
  const { t, locale } = useLocale();
  const model = usePoseLandmarker();
  const [exerciseId, setExerciseId] = useState<ExerciseId>("squat");
  const [choice, setChoice] = useState<SourceChoice | null>(null);
  const [result, setResult] = useState<FormCheckResult>({ status: "unseen", cues: [] });
  const [hint, setHint] = useState<string | null>(null);
  const src = useVideoSource();
  const { videoRef, kind, error, startCamera, loadFile, stop } = src;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mở nguồn video khi người dùng chọn; đổi nguồn thì dừng nguồn cũ trước
  useEffect(() => {
    if (!choice) return;
    if (choice.kind === "camera") void startCamera(choice.facing);
    else loadFile(choice.file);
    return () => stop();
  }, [choice, startCamera, loadFile, stop]);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = model.status === "ready" ? model.landmarker : null;
    if (!video || !canvas || !landmarker || kind === null) return;

    const cfg = EXERCISES[exerciseId];
    const smoother = createPoseSmoother<Landmarks[number]>();
    // Ổn định theo từng khung, còn màn hình chỉ cập nhật theo HUD_INTERVAL_MS
    let stability: FormStabilityState = INITIAL_FORM_STABILITY;
    let raf = 0;
    let lastTime = -1;
    let lastPush = 0;
    let sized = false;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (video.readyState < 2 || video.currentTime === lastTime) return;
      lastTime = video.currentTime;
      if (!sized && video.videoWidth > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        sized = true;
      }
      const now = performance.now();
      let lm: Landmarks | null = null;
      try {
        lm = landmarker.detectForVideo(video, now).landmarks[0] ?? null;
      } catch {
        return;
      }
      if (lm) lm = smoother.apply(lm, now);
      else smoother.reset();

      if (!lm) {
        drawSkeleton(canvas, null, []);
        stability = stepFormStability(stability, { status: "unseen", cues: [] });
        if (now - lastPush > HUD_INTERVAL_MS) {
          lastPush = now;
          setHint(null);
          setResult(stability.shown);
        }
        return;
      }

      const cal = checkCalibration(lm, cfg.requiredJoints);
      const values = measureAll(cfg.metrics, lm);
      const r = evaluateForm(cfg, values, cal.ready);
      stability = stepFormStability(stability, r);
      const highlight = stability.shown.cues[0]?.joints ?? [];
      drawSkeleton(canvas, lm, highlight);

      if (now - lastPush > HUD_INTERVAL_MS) {
        lastPush = now;
        setHint(cal.hint);
        setResult(stability.shown);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [model, kind, exerciseId, videoRef]);

  const mirrored = choice?.kind === "camera" && choice.facing === "user";
  const mirrorStyle = mirrored ? { transform: "scaleX(-1)" } : undefined;
  const name = exerciseNameFor(exerciseId, locale);
  const topCue = result.cues[0]?.cue;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 p-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-black">{t("fc.title")}</h1>
        <p className="text-sm text-muted">{t("fc.desc")}</p>
      </div>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        {t("fc.pick")}
        <select
          value={exerciseId}
          onChange={(e) => setExerciseId(e.target.value as ExerciseId)}
          className="rounded-xl border border-border bg-card px-3 py-2.5"
        >
          {IDS.map((id) => (
            <option key={id} value={id}>
              {exerciseNameFor(id, locale)}
            </option>
          ))}
        </select>
      </label>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {model.status === "error" && <p className="text-sm text-red-400">{model.message}</p>}

      {choice === null ? (
        <SourcePicker onPick={setChoice} />
      ) : (
        <div className="relative mx-auto aspect-[3/4] w-full overflow-hidden rounded-3xl border border-white/10 bg-black">
          <video ref={videoRef} playsInline muted className="absolute inset-0 h-full w-full object-cover" style={mirrorStyle} />
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={mirrorStyle} />
          <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-black/65 px-4 py-3 text-sm font-semibold text-white backdrop-blur-md">
            {result.status === "good" && <span className="text-accent">{t("fc.ok")}</span>}
            {result.status === "fix" && topCue && <span className="text-red-300">{t("fc.fix", { cue: topCue })}</span>}
            {result.status === "unseen" && <span>{hint ?? t("fc.waiting")}</span>}
          </div>
        </div>
      )}

      {choice !== null && (
        <button type="button" onClick={() => setChoice(null)} className="text-sm font-semibold text-muted underline underline-offset-4">
          {t("fc.change")}
        </button>
      )}

      <p className="text-xs text-muted">{t("fc.disclaimer", { name })}</p>
      <Link href="/library" className="text-center text-sm font-semibold text-muted hover:text-text">
        {t("fc.back")}
      </Link>
    </div>
  );
}

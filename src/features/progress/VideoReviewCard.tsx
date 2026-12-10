"use client";

import { useState } from "react";
import type { PoseLandmarker as PoseLandmarkerT } from "@mediapipe/tasks-vision";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { analyzeVideoFrames, type VideoFrame, type VideoReport } from "@/lib/pose/video-analysis";

// Giới hạn để một video dài không làm trình duyệt treo: tối đa 2 phút, 10 khung hình mỗi giây
const MAX_SECONDS = 120;
const STEP_S = 0.1;
const WIDTH = 640;
const REP_IDS = (Object.keys(EXERCISES) as ExerciseId[]).filter((id) => EXERCISES[id].mode !== "hold");

const WASM_PATH = "/mediapipe/wasm";
const MODEL_PATH = "/models/pose_landmarker_lite.task";

function seekTo(video: HTMLVideoElement, t: number): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      video.removeEventListener("seeked", done);
      resolve();
    };
    video.addEventListener("seeked", done);
    video.currentTime = t;
  });
}

function loadMetadata(video: HTMLVideoElement): Promise<void> {
  return new Promise((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () => reject(new Error("video"));
  });
}

const mmss = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * Phân tích một video đã quay: chọn bài, chọn file, xem số rep và lúc xảy ra lỗi.
 * Video chỉ được đọc trên máy này, không tải lên. Mô hình chỉ tải khi bấm phân tích.
 */
export function VideoReviewCard() {
  const { t } = useLocale();
  const [exerciseId, setExerciseId] = useState<ExerciseId>(REP_IDS[0]);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [report, setReport] = useState<VideoReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const config = EXERCISES[exerciseId];

  const analyze = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setReport(null);
    setProgress(0);
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    let landmarker: PoseLandmarkerT | null = null;
    try {
      await loadMetadata(video);
      const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
      const options = { runningMode: "VIDEO" as const, numPoses: 1, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 };
      landmarker = await PoseLandmarker.createFromOptions(vision, { baseOptions: { modelAssetPath: MODEL_PATH, delegate: "CPU" }, ...options });

      const duration = Math.min(video.duration, MAX_SECONDS);
      const canvas = document.createElement("canvas");
      canvas.width = WIDTH;
      canvas.height = Math.round((video.videoHeight / video.videoWidth) * WIDTH);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");

      const frames: VideoFrame[] = [];
      for (let t = 0; t < duration; t += STEP_S) {
        await seekTo(video, t);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const tMs = Math.round(t * 1000);
        let landmarks: VideoFrame["landmarks"] = null;
        try {
          landmarks = landmarker.detectForVideo(canvas, tMs).landmarks[0] ?? null;
        } catch {
          landmarks = null;
        }
        frames.push({ tMs, landmarks });
        setProgress(t / duration);
      }
      setReport(analyzeVideoFrames(config, frames));
    } catch {
      setError(t("vr.err.read"));
    } finally {
      landmarker?.close();
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  };

  const unmeasuredPct = report && report.totalFrames > 0 ? Math.round((report.unmeasuredFrames / report.totalFrames) * 100) : 0;

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-sm font-bold">{t("vr.title")}</div>
        <div className="text-xs text-muted">
          {t("vr.desc")}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-bold text-muted">
          {t("vr.exercise")}
          <select value={exerciseId} onChange={(e) => setExerciseId(e.target.value as ExerciseId)} className="tap-target rounded-xl border border-border bg-surface-2 px-3 text-sm text-text">
            {REP_IDS.map((id) => (
              <option key={id} value={id}>
                {EXERCISES[id].name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-bold text-muted">
          {t("vr.file")}
          <input
            type="file"
            accept="video/*"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setReport(null);
            }}
            className="tap-target rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm text-text"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!file || busy} onClick={analyze} className="tap-target rounded-xl bg-accent px-5 text-sm font-black text-accent-ink disabled:opacity-50">
          {busy ? t("vr.analyzing", { pct: Math.round(progress * 100) }) : t("vr.analyze")}
        </button>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      </div>

      {report && (
        <div className="flex flex-col gap-3 text-sm">
          <p>
            <span className="font-black">{report.validReps}</span> {t("vr.reps", { total: report.totalAttempts })} · {config.name}
          </p>
          {unmeasuredPct > 30 && (
            <p className="rounded-xl bg-warn/10 px-3 py-2 text-warn">
              {t("vr.unmeasured", { pct: unmeasuredPct })}
            </p>
          )}
          {report.moments.length === 0 ? (
            <p className="text-muted">{t("vr.noFault")}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {report.moments.map((m, i) => {
                const rule = config.faults.find((f) => f.id === m.id);
                return (
                  <li key={`${m.id}-${m.rep}-${i}`} className="rounded-xl border border-border bg-surface px-3 py-2">
                    <span className="font-bold">{mmss(m.tMs)}</span>
                    <span className="text-muted"> · rep {m.rep} · </span>
                    {rule?.cue ?? m.id}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Card>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { EXERCISES, getCueCooldownMs } from "@/lib/pose/exercises";
import { checkCalibration, createCountdown } from "@/lib/pose/calibration";
import { createRepCounter } from "@/lib/pose/repCounter";
import { createHoldCounter } from "@/lib/pose/hold";
import { createPoseSmoother } from "@/lib/pose/smoothing";
import { createSnapshotPolicy } from "@/lib/pose/snapshot-policy";
import { recordMistake } from "./mistakeCapture";
import { describeMetrics, type MetricReading } from "@/lib/pose/debug";
import { ProgressRing } from "@/components/ui/ProgressRing";
import type { Landmarks } from "@/lib/pose/landmarks";
import type { FaultCue } from "@/lib/pose/faultCues";
import { createSpeechPolicy, JOINT_VI } from "@/lib/voice/policy";
import { liveSpeech, LIVE_TIMEOUT_MS, shouldAskLive, type LiveCueFacts } from "@/lib/voice/live-cue";
import { createSpeechQueue } from "@/lib/voice/speech-queue";
import { createLineMemory } from "@/lib/voice/line-memory";
import { recordRep, type SetStats } from "@/lib/session/workout";
import { validUnit, type SetPlan } from "@/lib/session/plan";
import { drawSkeleton } from "./draw";
import { speakText, subscribeVoices, voiceAvailable } from "./speech";
import { playAi, stopAi } from "./remoteVoice";
import { cueSpeech } from "@/lib/voice/policy";
import { loadCueBank, spokenCue } from "@/lib/voice/cue-text";
import { nextCleanStreak, praiseFor } from "@/lib/voice/praise";
import cueBankData from "@/data/cue-bank.json";
import { useWakeLock } from "./useWakeLock";
import { playSfx } from "./sfx";
import { hapticPattern, type HapticKind } from "@/lib/audio/haptics";
import { shouldPlayAgain } from "@/lib/audio/sfx-plan";
import { type Facing, useVideoSource } from "./useVideoSource";
import { exerciseNameFor } from "@/features/i18n/exerciseName";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { tutorialUrl } from "@/lib/library/youtube";
import { EXERCISES as LIBRARY } from "@/data/exercises";

export type SourceChoice = { kind: "camera"; facing: Facing } | { kind: "file"; file: File };

interface Hud {
  hint: string | null;
  countdown: 3 | 2 | 1 | "start" | null;
  validReps: number;
  totalAttempts: number;
  cue: string | null;
}

const EMPTY_HUD: Hud = { hint: null, countdown: null, validReps: 0, totalAttempts: 0, cue: null };

// Ngân hàng câu nhắc sinh sẵn. Chưa có câu nào thì mọi lỗi vẫn đọc câu gốc của bài.
const CUE_BANK = loadCueBank(cueBankData);

interface Props {
  stage: "calibrate" | "active";
  set: SetPlan;
  landmarker: PoseLandmarker;
  choice: SourceChoice;
  voiceOn: boolean;
  onToggleVoice: () => void;
  onChoice: (c: SourceChoice | null) => void;
  onCalibrated: () => void;
  onSetDone: (stats: SetStats) => void;
  /** Gợi ý góc đặt camera của bài đang tập. */
  cameraTip?: string;
  /** Hiệu ứng âm thanh bật hay tắt. */
  sfxOn: boolean;
  onToggleSfx: () => void;
}

const EMPTY_STATS: SetStats = { validReps: 0, totalAttempts: 0, faultCounts: {} };

export function CameraStage({ stage, set, landmarker, choice, voiceOn, onToggleVoice, onChoice, onCalibrated, onSetDone, cameraTip, sfxOn, onToggleSfx }: Props) {
  const src = useVideoSource();
  // Giữ màn hình sáng suốt lúc đang vào vị trí và tập; component này chỉ tồn tại trong các giai đoạn đó
  useWakeLock(true);
  const { t, locale } = useLocale();
  const noPersonHint = t("co.cam.noPerson");
  const holdStillHint = t("co.cam.holdStill");
  const { videoRef, kind, error } = src;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState<Hud>(EMPTY_HUD);
  const [starting, setStarting] = useState(true);
  const [debugOn, setDebugOn] = useState(false);
  const [debugRows, setDebugRows] = useState<MetricReading[]>([]);
  const debugRef = useRef(false);
  useEffect(() => {
    debugRef.current = debugOn;
  }, [debugOn]);

  // Các giá trị đọc trong vòng lặp rAF, giữ trong ref để không phải khởi tạo lại vòng lặp
  const voiceRef = useRef(voiceOn);
  // Giọng tiếng Việt có thể nạp chậm, nên theo dõi thay đổi danh sách giọng
  const voiceReady = useSyncExternalStore(subscribeVoices, () => voiceAvailable(locale), () => null);
  const onCalibratedRef = useRef(onCalibrated);
  const onSetDoneRef = useRef(onSetDone);
  const policyRef = useRef(createSpeechPolicy({ cueCooldownMs: getCueCooldownMs(), locale }));
  // Giọng AI chỉ có tiếng Việt; giao diện tiếng Anh đọc bằng giọng trình duyệt
  const localeRef = useRef(locale);
  const latestStats = useRef<SetStats>(EMPTY_STATS);
  const sfxRef = useRef(sfxOn);
  // Chụp ảnh lỗi: tối đa vài ảnh mỗi hiệp, mỗi bài/hiệp reset
  const snapRef = useRef(createSnapshotPolicy());
  useEffect(() => {
    snapRef.current.resetSet();
  }, [set.exercise, set.setNumber]);
  useEffect(() => {
    voiceRef.current = voiceOn;
    if (localeRef.current !== locale) {
      // Đổi ngôn ngữ giữa buổi thì tạo lại chính sách đọc để câu nhắc theo đúng ngôn ngữ mới
      localeRef.current = locale;
      policyRef.current = createSpeechPolicy({ cueCooldownMs: getCueCooldownMs(), locale });
    }
    sfxRef.current = sfxOn;
    onCalibratedRef.current = onCalibrated;
    onSetDoneRef.current = onSetDone;
  }, [voiceOn, sfxOn, locale, onCalibrated, onSetDone]);

  // Mở nguồn hình khi vào màn hình, và tắt khi rời đi
  const { startCamera, loadFile, restartFile, stop } = src;
  useEffect(() => {
    let alive = true;
    (async () => {
      setStarting(true);
      if (choice.kind === "camera") await startCamera(choice.facing);
      else loadFile(choice.file);
      if (alive) setStarting(false);
    })();
    return () => {
      alive = false;
      stop();
    };
  }, [choice, startCamera, loadFile, stop]);

  // Vòng lặp nhận dạng: calibration khi stage = calibrate, đếm rep khi stage = active
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || kind === null) return;

    if (stage === "calibrate" && kind === "file") restartFile();

    const cfg = EXERCISES[set.exercise];
    const countdown = createCountdown({ holdMs: 800, stepMs: 1000 });
    // Bài đếm rep dùng bộ đếm rep; bài giữ tư thế (plank) dùng bộ đếm giây
    const hold = cfg.mode === "hold" ? createHoldCounter(cfg) : null;
    const counter = hold ? null : createRepCounter(cfg);
    // Làm mượt toạ độ khớp trước khi đếm rep hay giữ tư thế, giảm rung làm sai góc
    const smoother = createPoseSmoother<Landmarks[number]>();
    let nextSpeakSec = 10;
    const policy = policyRef.current;
    let stats: SetStats = { validReps: 0, totalAttempts: 0, faultCounts: {} };
    // Số rep sạch liên tiếp, để khen đúng mốc
    let cleanStreak = 0;
    latestStats.current = stats;
    let lastTime = -1;
    let spokenCount: number | null = null;
    let finished = false;
    let lastPush = 0;
    let lastKey = "";
    let raf = 0;
    let sized = false;
    let lastDebugPush = 0;

    const pushHud = (next: Hud, now: number) => {
      const key = JSON.stringify(next);
      if (key === lastKey || now - lastPush < 120) return;
      lastKey = key;
      lastPush = now;
      setHud(next);
    };

    let lastWarnAt: number | null = null;
    // Âm thanh và rung cùng một công tắc: người dùng tắt âm cũng không bị rung
    const playOn = (kind: Parameters<typeof playSfx>[0]) => {
      if (!sfxRef.current) return;
      playSfx(kind);
      if (kind === "repSuccess" || kind === "formWarning") {
        try {
          navigator.vibrate?.(hapticPattern(kind as HapticKind));
        } catch {
          /* trình duyệt không hỗ trợ rung */
        }
      }
    };
    const warnSound = (now: number) => {
      if (shouldPlayAgain(lastWarnAt, now, 3000)) {
        lastWarnAt = now;
        playOn("formWarning");
      }
    };

    // Ưu tiên giọng AI (Gemini, giống nhau trên mọi máy). Lỗi mạng hoặc trình duyệt chặn thì quay về giọng có sẵn.
    // Các câu xếp vào hàng và đọc lần lượt, không đè lên nhau. Cùng khoá thì câu mới thay câu chờ cũ.
    const queue = createSpeechQueue();
    let playing = false;
    // Khi effect dọn dẹp (kết thúc hiệp, rời màn tập) thì không đọc thêm câu nào của hiệp này
    let disposed = false;
    const pump = () => {
      if (playing || disposed) return;
      const item = queue.next(performance.now());
      if (!item) return;
      playing = true;
      void playAi(item.text).then((ok) => {
        playing = false;
        if (disposed) return;
        if (!ok) speakText(item.text, "vi");
        pump();
      });
    };
    const speak = (u: { kind: string; text: string } | null, interrupt = false, key?: string) => {
      if (!u || !voiceRef.current || disposed) return;
      if (localeRef.current !== "vi") {
        speakText(u.text, localeRef.current, { interrupt });
        return;
      }
      if (interrupt) {
        queue.clear();
        stopAi();
      }
      queue.push({ key: key ?? u.text, text: u.text, at: performance.now() });
      pump();
    };
    // Nhớ các câu đã đọc trong hiệp, để lời AI sau không lặp lại
    const memory = createLineMemory();
    const sayCue = (text: string, key: string) => {
      const u = policy.repCue(text, performance.now(), key);
      if (!u) return;
      memory.push(u.text);
      speak(u, false, key);
    };

    // Lời AI viết theo lỗi và số đo thật, mỗi lỗi hỏi lại sau một khoảng, và chỉ một yêu cầu tại một thời điểm.
    // Quá thời gian hoặc lỗi mạng thì đọc câu có sẵn, nên người tập không bao giờ im lặng vì AI chậm.
    const liveAskAt = new Map<string, number>();
    let liveBusy = false;
    const askLive = async (facts: LiveCueFacts): Promise<string | null> => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), LIVE_TIMEOUT_MS);
      try {
        const res = await fetch("/api/coach-live", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ facts }),
          signal: ctrl.signal,
        });
        if (!res.ok) return null;
        const data = (await res.json()) as { text?: unknown };
        return typeof data.text === "string" && data.text.trim() !== "" ? data.text : null;
      } catch {
        return null;
      } finally {
        clearTimeout(timer);
      }
    };
    const speakRepFaults = (faults: readonly FaultCue[], now: number, turn: number) => {
      for (const f of faults) {
        const scripted = cueSpeech(spokenCue(CUE_BANK, set.exercise, f.id, f.cue, turn), f.joints);
        const cfg = EXERCISES[set.exercise];
        const canAsk = voiceRef.current && localeRef.current === "vi" && !liveBusy && shouldAskLive(liveAskAt.get(f.id), now);
        if (!canAsk) {
          sayCue(scripted, f.id);
          continue;
        }
        liveAskAt.set(f.id, now);
        liveBusy = true;
        const facts: LiveCueFacts = {
          exercise: cfg.name,
          fault: cfg.faults.find((x) => x.id === f.id)?.label ?? f.id,
          cue: f.cue,
          joints: f.joints.map((j) => JOINT_VI[j]),
          measured: f.measured ?? null,
          repNumber: turn,
          recent: memory.recent(),
        };
        void askLive(facts).then((live) => {
          liveBusy = false;
          sayCue(live ? liveSpeech(live) : scripted, f.id);
        });
      }
    };
    // Bài giữ tư thế không có rep nên dùng cooldown theo thời gian
    const speakHoldFaults = (faults: readonly FaultCue[], now: number, turn: number) => {
      for (const f of faults) speak(policy.cue(cueSpeech(spokenCue(CUE_BANK, set.exercise, f.id, f.cue, turn), f.joints), now, f.id));
    };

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

      // Chế độ Debug: dùng chung kết quả nhận dạng, cập nhật tối đa 5 lần mỗi giây
      if (debugRef.current && lm && now - lastDebugPush > 200) {
        lastDebugPush = now;
        setDebugRows(describeMetrics(cfg.metrics, lm));
      }

      if (stage === "calibrate") {
        if (!lm) {
          drawSkeleton(canvas, null, []);
          countdown.update(false, now);
          pushHud({ ...EMPTY_HUD, hint: noPersonHint }, now);
          return;
        }
        const cal = checkCalibration(lm, cfg.requiredJoints);
        drawSkeleton(canvas, lm, []);
        const cd = countdown.update(cal.ready, now);
        if (cd.count !== null && cd.count !== spokenCount) {
          spokenCount = cd.count;
          speak(policy.countdown(cd.count), true);
          playOn("beep");
        }
        if (cd.phase === "done" && !finished) {
          finished = true;
          speak(policy.start(), true);
          playOn("beep");
          onCalibratedRef.current();
          return;
        }
        pushHud(
          {
            ...EMPTY_HUD,
            hint: cal.ready ? holdStillHint : cal.hint,
            countdown: cd.count ?? (cd.phase === "done" ? "start" : null),
          },
          now,
        );
        return;
      }

      // stage === "active"
      if (!lm) {
        drawSkeleton(canvas, null, []);
        pushHud({ ...EMPTY_HUD, hint: noPersonHint, validReps: stats.validReps, totalAttempts: stats.totalAttempts }, now);
        return;
      }
      if (hold) {
        const h = hold.update(lm, now);
        if (!h.visible) {
          drawSkeleton(canvas, null, []);
          pushHud({ ...EMPTY_HUD, hint: h.hint, validReps: stats.validReps, totalAttempts: stats.totalAttempts }, now);
          return;
        }
        drawSkeleton(canvas, lm, h.highlightJoints);
        stats = { validReps: h.validSeconds, totalAttempts: h.totalSeconds, faultCounts: stats.faultCounts };
        latestStats.current = stats;
        // Đọc mốc mỗi 10 giây giữ đúng tư thế
        if (h.validSeconds >= nextSpeakSec) {
          nextSpeakSec += 10;
          speak(policy.holdTime(h.validSeconds));
        }
        if (h.cue) {
          speakHoldFaults(h.faultCues, now, h.validSeconds);
          warnSound(now);
          if (snapRef.current.shouldCapture(now)) {
            void recordMistake({ video, overlay: canvas, exercise: set.exercise, setNumber: set.setNumber, cue: h.cue });
          }
        }
        pushHud(
          { ...EMPTY_HUD, hint: h.inPosition ? null : h.hint, validReps: h.validSeconds, totalAttempts: h.totalSeconds, cue: h.cue },
          now,
        );
        if (h.validSeconds >= set.targetReps && !finished) {
          finished = true;
          onSetDoneRef.current(stats);
        }
        return;
      }
      if (!counter) return;
      const r = counter.update(lm, now);
      if (!r.visible) {
        drawSkeleton(canvas, null, []);
        pushHud({ ...EMPTY_HUD, hint: r.hint, validReps: stats.validReps, totalAttempts: stats.totalAttempts }, now);
        return;
      }
      drawSkeleton(canvas, lm, r.highlightJoints);

      stats = {
        validReps: r.validReps,
        totalAttempts: r.totalAttempts,
        faultCounts: r.completedRep ? recordRep(stats.faultCounts, r.completedRep) : stats.faultCounts,
      };
      latestStats.current = stats;

      if (r.completedRep) {
        const fixed = policy.afterRep(r.completedRep);
        if (fixed) speak(fixed);
        cleanStreak = nextCleanStreak(cleanStreak, r.completedRep);
        const praise = praiseFor(cleanStreak);
        if (praise) speak({ kind: "confirm", text: praise });
      }
      if (r.completedRep?.valid) {
        speak(policy.repCount(r.validReps));
        playOn("repSuccess");
      }
      if (r.cue) {
        speakRepFaults(r.faultCues, now, r.validReps);
        warnSound(now);
        if (snapRef.current.shouldCapture(now)) {
          void recordMistake({ video, overlay: canvas, exercise: set.exercise, setNumber: set.setNumber, cue: r.cue });
        }
      }

      pushHud(
        {
          ...EMPTY_HUD,
          validReps: r.validReps,
          totalAttempts: r.totalAttempts,
          cue: r.cue,
        },
        now,
      );

      if (r.validReps >= set.targetReps && !finished) {
        finished = true;
        onSetDoneRef.current(stats);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      disposed = true;
      queue.clear();
      stopAi();
    };
  }, [landmarker, stage, set, kind, videoRef, restartFile, noPersonHint, holdStillHint, locale]);

  const mirrored = choice.kind === "camera" && choice.facing === "user";
  const mirrorStyle = mirrored ? { transform: "scaleX(-1)" } : undefined;
  
  return (
    <div className="flex flex-col gap-4">
      <div className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-black shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 h-full w-full object-cover"
          style={mirrorStyle}
        />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={mirrorStyle} />

        {debugOn && (
          <div className="pointer-events-none absolute left-3 top-14 rounded-lg bg-black/70 px-2 py-1.5 font-mono text-[11px] leading-5 text-accent">
            {debugRows.length === 0 && <div className="text-muted">{t("co.cam.noData")}</div>}
            {debugRows.map((r) => (
              <div key={r.key}>
                {r.key}: {r.value}
              </div>
            ))}
          </div>
        )}

        {/* Lớp vignette tối nhẹ ở viền trên và dưới để chữ luôn nổi */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/75 to-transparent" />

        {stage === "active" && hud.validReps > 0 && (
          <div key={`flash-${hud.validReps}`} className="pointer-events-none absolute inset-0 rounded-3xl border-4 border-accent animate-flash" />
        )}

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="rounded-xl border border-white/15 bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            {t("co.cam.setLabel", { name: exerciseNameFor(set.exercise, locale), n: set.setNumber, total: set.setsTotal })}
          </div>
          {LIBRARY.find((e) => e.id === set.exercise) && (
            <a
              href={tutorialUrl(LIBRARY.find((e) => e.id === set.exercise)!)}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto rounded-xl border border-white/15 bg-black/55 px-3 py-1.5 text-xs font-semibold text-white underline decoration-white/60 underline-offset-2 backdrop-blur-md"
            >
              {t("co.video")}
            </a>
          )}
          {stage === "active" && (
            <div className="rounded-2xl border border-white/15 bg-black/55 px-3 py-2 text-right backdrop-blur-md">
              {EXERCISES[set.exercise].mode === "hold" ? (
                <ProgressRing value={hud.validReps} max={set.targetReps} size={84} stroke={7}>
                  <span className="text-2xl font-black leading-none text-accent">{hud.validReps}</span>
                  <span className="text-[10px] text-white/80">/ {set.targetReps}s</span>
                </ProgressRing>
              ) : (
                <>
                  <div className="text-4xl font-black leading-none text-accent drop-shadow-[0_0_10px_rgba(198,255,0,0.45)]">
                    <span key={hud.validReps} className="inline-block animate-pop">
                      {hud.validReps}
                    </span>
                    <span className="text-lg text-white/80"> / {set.targetReps}</span>
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-white/80">{validUnit(set.exercise)}</div>
                  <div className="mt-1 max-w-[12rem] text-[10px] leading-snug text-white/80">{t("co.hud.rule")}</div>
                </>
              )}
            </div>
          )}
        </div>

        {stage === "calibrate" && hud.countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-8xl font-black text-accent drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
              {hud.countdown === "start" ? "GO" : hud.countdown}
            </div>
          </div>
        )}

        {(starting || hud.hint) && (
          <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/15 bg-black/55 px-3 py-2.5 text-center text-sm text-white backdrop-blur-md">
            {starting ? t("co.cam.opening") : hud.hint}
          </div>
        )}
        {error && (
          <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 rounded-lg bg-danger/90 px-3 py-2 text-center text-sm font-semibold text-white">
            {error}
          </div>
        )}
      </div>

      {stage === "active" && EXERCISES[set.exercise].breathing && (
        <div className="mx-auto w-full max-w-md text-center text-xs text-muted">🫁 {EXERCISES[set.exercise].breathing}</div>
      )}

      {stage === "calibrate" && cameraTip && (
        <div className="mx-auto w-full max-w-md text-center text-xs text-accent/90">📷 {cameraTip}</div>
      )}

      {stage === "active" && hud.cue && (
        <div className="mx-auto w-full max-w-md rounded-2xl border border-danger/50 bg-danger/15 px-4 py-3 text-center text-sm font-semibold text-danger shadow-[0_0_24px_rgba(255,92,92,0.2)] backdrop-blur-md">
          {hud.cue}
        </div>
      )}

      <div className="mx-auto flex w-full max-w-md flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={debugOn}
          onClick={() => setDebugOn((v) => !v)}
          className="rounded-xl border border-border bg-surface px-3 py-2.5 text-xs font-semibold text-muted"
        >
          {debugOn ? t("co.cam.debugOff") : t("co.cam.debugOn")}
        </button>
        {choice.kind === "camera" && (
          <button
            type="button"
            onClick={() => onChoice({ kind: "camera", facing: choice.facing === "user" ? "environment" : "user" })}
            className="flex-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-semibold"
          >
            {t("co.cam.flip")}
          </button>
        )}
        <button
          type="button"
          onClick={onToggleSfx}
          aria-pressed={sfxOn}
          className="flex-1 rounded-xl border border-white/10 bg-zinc-900/70 px-3 py-2.5 text-sm font-semibold backdrop-blur-sm"
        >
          {sfxOn ? t("co.cam.fxOff") : t("co.cam.fxOn")}
        </button>
        <button
          type="button"
          onClick={onToggleVoice}
          aria-pressed={voiceOn}
          className="flex-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-semibold"
        >
          {voiceOn ? t("co.cam.voiceOff") : t("co.cam.voiceOn")}
        </button>
        {voiceOn && voiceReady === false && (
          <p role="status" className="basis-full text-xs text-warn">
            {t("co.cam.noVoice")}
          </p>
        )}
        <button
          type="button"
          onClick={() => onChoice(null)}
          className="flex-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-semibold"
        >
          {t("co.cam.changeSource")}
        </button>
        {stage === "active" && (
          <button
            type="button"
            onClick={() => onSetDoneRef.current(latestStats.current)}
            className="w-full rounded-full bg-accent px-3 py-3 text-sm font-black text-accent-ink"
          >
            {t("co.cam.endSet")}
          </button>
        )}
      </div>
    </div>
  );
}

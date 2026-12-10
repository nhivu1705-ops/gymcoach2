"use client";

import { useLocale } from "@/features/i18n/LocaleProvider";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { EXERCISES as LIBRARY_EXERCISES } from "@/data/exercises";
import { estimateSessionKcal } from "@/lib/session/calories";
import { loadOnboarding } from "@/lib/onboarding/onboarding";
import { localizedExercise } from "@/data/exercises-en";

const localizedCameraTip = (id: string, locale: "vi" | "en") => {
  const e = LIBRARY_EXERCISES.find((x) => x.id === id);
  return e ? localizedExercise(e, locale).cameraTip : undefined;
};
import { cooldownFor, WARMUP_MOVES } from "@/lib/session/warmup";
import type { MuscleGroup } from "@/types/exercise";
import { MovementStep } from "./MovementStep";
import { INJURY_KEY, isZoneList, toggleZone } from "@/lib/session/injury";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { playSfx, unlockSfx } from "./sfx";
import { unlockSpeech } from "./speech";
import { useTodayPlan } from "@/features/planner/useTodayPlan";
import { PageHeader } from "@/components/ui/PageHeader";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { useExerciseTuning } from "./useExerciseTuning";
import { Card } from "@/components/ui/Card";
import { buildCustomSets, targetOf, type SetPlan } from "@/lib/session/plan";
import { createWorkout, workoutReducer, type Feeling } from "@/lib/session/workout";
import { saveFeeling } from "@/lib/storage";
import { HISTORY_KEY, isSessionRecord, type SessionRecord } from "@/lib/progress/history";
import { flattenRoutine, isRoutineList, ROUTINES_KEY, type Routine } from "@/lib/routine/routine";
import { CameraStage, type SourceChoice } from "./CameraStage";
import { DoneStep } from "./DoneStep";
import { PlanStep, type QuickWorkout } from "./PlanStep";
import { RestStep } from "./RestStep";
import { loadAdvice } from "@/lib/progress/load-advice";
import { SourcePicker } from "./SourcePicker";
import { usePoseLandmarker } from "./useMediaPipe";
import { useStoredValue } from "@/hooks/useStoredValue";
import { LoadingPanel } from "@/components/ui/LoadingPanel";
import { GOAL_KEY } from "@/features/i18n/labelKeys";

const VOICE_KEY = "gymcoach.voice.v1";
const SFX_KEY = "gymcoach.sfx.v1";
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);
const EMPTY_HISTORY: SessionRecord[] = [];
const EMPTY_ZONES: InjuryZone[] = [];

// Điều phối 4 bước của buổi tập: lộ trình → vào vị trí → đang tập → nghỉ & tổng kết
// Chờ tải tinh chỉnh ngưỡng xong rồi mới dựng buổi tập, để mọi lượt đếm dùng đúng cấu hình
// Cấu hình mặc định khi vào thẳng bài từ thư viện
const DIRECT_SETS = 2;
const DIRECT_REST_SEC = 45;

export function CoachApp(props: { initialExercise?: ExerciseId; routineId?: string }) {
  const { t } = useLocale();
  const ready = useExerciseTuning();
  if (!ready) return <LoadingPanel label={t("co.app.preparing")} />;
  return <CoachAppInner {...props} />;
}

function CoachAppInner({ initialExercise, routineId }: { initialExercise?: ExerciseId; routineId?: string }) {
  const { t, locale } = useLocale();
  const model = usePoseLandmarker();
  const [voiceOn, setVoiceOn] = useStoredValue<boolean>(VOICE_KEY, isBool, true);
  const [sfxOn, setSfxOn] = useStoredValue<boolean>(SFX_KEY, isBool, true);
  const [injuries, setInjuries] = useStoredValue<InjuryZone[]>(INJURY_KEY, isZoneList, EMPTY_ZONES);
  const toggleVoice = () => {
    // Bật tiếng là một lần chạm: mở khoá giọng nói ngay tại đây
    if (!voiceOn) unlockSpeech();
    setVoiceOn(!voiceOn);
  };
  const [choice, setChoice] = useState<SourceChoice | null>(null);
  const [state, dispatch] = useReducer(workoutReducer, undefined, () => createWorkout("base"));
  const [history, setHistory] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY_HISTORY);
  // Mục tiêu đã tăng theo cảm nhận "Nhẹ" của buổi trước
  const [routines] = useStoredValue<Routine[]>(ROUTINES_KEY, isRoutineList, []);
  const routine = routineId ? routines.find((r) => r.id === routineId) : undefined;
  const startedAt = useRef<string>(new Date().toISOString());
  const savedRef = useRef(false);
  // Calo ước tính của buổi vừa xong, tính lúc lưu để hiện ở tổng kết
  const [doneKcal, setDoneKcal] = useState<number | null>(null);

  // Khi buổi kết thúc, lưu vào lịch sử đúng một lần
  useEffect(() => {
    if (state.stage !== "done") {
      savedRef.current = false;
      return;
    }
    if (savedRef.current || state.records.length === 0) return;
    savedRef.current = true;
    const record: SessionRecord = {
      id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
      startedAt: startedAt.current,
      endedAt: new Date().toISOString(),
      goal: state.goal,
      sets: state.records.map((r) => {
        const plan = state.sets[r.setIndex];
        return {
          exercise: r.exercise,
          setNumber: r.setNumber,
          targetReps: plan?.targetReps ?? 0,
          validReps: r.validReps,
          totalAttempts: r.totalAttempts,
          feeling: r.feeling,
          faultCounts: r.faultCounts,
          weightKg: r.weightKg,
          rir: r.rir,
        };
      }),
    };
    setHistory([...history, record].slice(-300));
    setDoneKcal(estimateSessionKcal(record, loadOnboarding()?.weightKg ?? null));
  }, [state.stage, state.records, state.sets, state.goal, history, setHistory]);

  // Đồng hồ nghỉ: mỗi giây gửi một TICK. Ngay trước khi hết giờ thì báo chuông.
  const restRef = useRef(0);
  useEffect(() => {
    restRef.current = state.restLeft;
  }, [state.restLeft]);
  useEffect(() => {
    if (state.stage !== "rest") return;
    const id = window.setInterval(() => {
      if (restRef.current === 1 && sfxOn) playSfx("restDone");
      dispatch({ type: "TICK" });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.stage, sfxOn]);

  // Khởi động trước khi tập, giãn cơ trước tổng kết
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [cooldownDone, setCooldownDone] = useState(false);
  const cooldownGroups = useMemo(() => {
    const groups = new Set<MuscleGroup>();
    for (const s of state.sets) {
      const g = LIBRARY_EXERCISES.find((e) => e.id === s.exercise)?.group;
      if (g) groups.add(g);
    }
    return [...groups];
  }, [state.sets]);
  const cooldownMoves = useMemo(() => cooldownFor(cooldownGroups), [cooldownGroups]);
  const beginWith = (action: () => void) => {
    unlockSfx();
    unlockSpeech();
    setCooldownDone(false);
    setPending(() => action);
  };
  const finishWarmup = () => {
    const run = pending;
    setPending(null);
    run?.();
  };
  const showCooldown = state.stage === "done" && !cooldownDone && state.records.length > 0;

  const set = state.sets[state.cursor];
  const record = state.records.find((r) => r.setIndex === state.cursor) ?? null;
  const nextSet = state.sets[state.cursor + 1] ?? null;

  // Buổi gợi ý theo ngày: tính lại khi sang ngày mới, khi lịch sử, mục tiêu, vùng đau hoặc lựa chọn nhanh đổi
  // Buổi gợi ý hôm nay dùng chung với Tổng quan và Chat (xem features/planner/useTodayPlan)
  const { plan, context: dailyCtx, goal, chooseGoal, updateContext, shuffle, onboarding } = useTodayPlan(initialExercise);

  const start = () => {
    setChoice(null);
    startedAt.current = new Date().toISOString();
    dispatch({ type: "START", goal, customSets: plan?.sets ?? [] });
  };
  const toggleSfx = () => setSfxOn(!sfxOn);

  // Buổi tập đã lưu: chạy đúng các bài và hiệp đã cấu hình
  const startRoutine = (r: Routine) => {
    setChoice(null);
    startedAt.current = new Date().toISOString();
    dispatch({ type: "START", goal, customSets: flattenRoutine(r) });
  };

  // Tập nhanh: một bài với số hiệp, mục tiêu và thời gian nghỉ tự chọn
  const startTimeBox = (sets: SetPlan[]) => {
    setChoice(null);
    startedAt.current = new Date().toISOString();
    dispatch({ type: "START", goal, customSets: sets });
  };
  const startQuick = (q: QuickWorkout) => {
    setChoice(null);
    startedAt.current = new Date().toISOString();
    dispatch({
      type: "START",
      goal,
      customSets: buildCustomSets(q.exercise, q.sets, q.target, q.restSec),
    });
  };

  // Vào từ thư viện ("Tập bài này"): bắt đầu ngay bài đó thay vì dừng ở lộ trình. Vẫn qua khởi động
  // (có nút bỏ qua) và chọn nguồn hình như thường. Chỉ chạy một lần khi vào trang; "Thoát" về lộ trình.
  // Giữ bản mới nhất của hành động để effect một lần không cần phụ thuộc hàm tạo lại mỗi lần render
  const directLaunch = useRef<() => void>(() => undefined);
  useEffect(() => {
    directLaunch.current = () =>
      beginWith(() =>
        startQuick({ exercise: initialExercise!, sets: DIRECT_SETS, target: targetOf(goal, initialExercise!), restSec: DIRECT_REST_SEC }),
      );
  });
  const directStarted = useRef(false);
  useEffect(() => {
    if (!initialExercise || directStarted.current) return;
    directStarted.current = true;
    directLaunch.current();
  }, [initialExercise]);

  const onFeel = (feeling: Feeling) => {
    if (!record) return;
    saveFeeling({
      at: new Date().toISOString(),
      exercise: record.exercise,
      setNumber: record.setNumber,
      feeling,
      validReps: record.validReps,
      totalAttempts: record.totalAttempts,
    });
    dispatch({ type: "FEEL", feeling });
  };

  const showHeader = state.stage !== "plan";

  if (pending) {
    return (
      <div className="p-5 md:p-8">
        <MovementStep eyebrow={t("co.app.warmupEyebrow")} title={t("co.app.warmupTitle")} moves={WARMUP_MOVES} sfxOn={sfxOn} onDone={finishWarmup} onSkip={finishWarmup} />
      </div>
    );
  }
  if (showCooldown) {
    return (
      <div className="p-5 md:p-8">
        <MovementStep
          eyebrow={t("co.app.cooldownEyebrow")}
          title={t("co.app.cooldownTitle")}
          moves={cooldownMoves}
          sfxOn={sfxOn}
          onDone={() => setCooldownDone(true)}
          onSkip={() => setCooldownDone(true)}
        />
      </div>
    );
  }

  return (
    <>
      {state.stage === "plan" && (
        <>
          <PageHeader
            eyebrow={t("co.app.planEyebrow")}
            title={t("nav.coach")}
            description={t("co.app.desc")}
          />
          <div className="p-5 md:p-8">
            {routineId && (
              <Card className="mb-5 flex flex-col gap-3">
                {routine ? (
                  <>
                    <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("co.app.yourWorkout")}</div>
                    <div className="font-bold">{routine.name}</div>
                    <div className="text-sm text-muted">{routine.items.map((i) => EXERCISES[i.exercise].name).join(" → ")}</div>
                    <button type="button" disabled={model.status !== "ready"} onClick={() => beginWith(() => startRoutine(routine))} className="rounded-full bg-accent px-4 py-3 text-sm font-black text-accent-ink disabled:opacity-40">
                      {t("co.app.doRoutine")}
                    </button>
                  </>
                ) : (
                  <div className="text-sm text-muted">{t("co.app.routineMissing")}</div>
                )}
              </Card>
            )}
            {plan && dailyCtx && (
              <PlanStep pinned={initialExercise} goal={goal} onGoal={chooseGoal} model={model} onStart={() => beginWith(start)} onQuickStart={(q) => beginWith(() => startQuick(q))} plan={plan} context={dailyCtx} onContext={updateContext} onShuffle={shuffle} injuries={injuries} onToggleInjury={(z) => setInjuries(toggleZone(injuries, z))} onTimeBoxStart={(sets) => beginWith(() => startTimeBox(sets))} defaultMinutes={onboarding?.minutesPerSession} />
            )}
          </div>
        </>
      )}

      {showHeader && set && state.stage !== "done" && (
        <div className="flex items-center justify-between gap-3 border-b border-border py-3 pl-5 pr-24 md:px-8">
          <div className="text-sm">
            <span className="font-bold text-accent">{EXERCISES[set.exercise].name}</span>
            <span className="text-muted">
              {" "}· {t("co.app.setStep", { n: set.setNumber, total: set.setsTotal, step: state.cursor + 1, steps: state.sets.length })}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setChoice(null);
              dispatch({ type: "ABORT" });
            }}
            className="text-sm font-semibold text-muted hover:text-text"
          >
            {t("co.app.exit")}
          </button>
        </div>
      )}

      {(state.stage === "calibrate" || state.stage === "active") && set && (
        <div className="p-5 md:p-8">
          {model.status !== "ready" ? (
            <div className="mx-auto max-w-md rounded-xl border border-border px-3 py-2 text-sm text-muted">
              {model.status === "error" ? model.message : t("co.app.modelLoading")}
            </div>
          ) : choice === null ? (
            <>
              <div className="mx-auto mb-4 max-w-md text-center">
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("co.app.position")}</div>
                <p className="mt-1 text-sm text-muted">{t("co.app.positionDesc")}</p>
              </div>
              <section aria-label={t("co.guide.title")} className="mx-auto mb-4 max-w-md rounded-2xl border border-border bg-card p-4 text-left">
                <h3 className="text-sm font-bold">{t("co.guide.title")}</h3>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-muted">
                  <li>{t("co.guide.1")}</li>
                  <li>{t("co.guide.2")}</li>
                  <li>{t("co.guide.3")}</li>
                  <li>{t("co.guide.4")}</li>
                </ol>
              </section>
              <SourcePicker onPick={setChoice} />
              <p className="mx-auto mt-4 max-w-md text-center text-xs text-muted">{t("co.camera.privacy")}</p>
            </>
          ) : (
            <CameraStage
              stage={state.stage}
              set={set}
              landmarker={model.landmarker}
              choice={choice}
              voiceOn={voiceOn}
              onToggleVoice={toggleVoice}
              sfxOn={sfxOn}
              onToggleSfx={toggleSfx}
              onChoice={setChoice}
              onCalibrated={() => dispatch({ type: "CALIBRATED" })}
              onSetDone={(stats) => dispatch({ type: "SET_DONE", stats })}
              cameraTip={localizedCameraTip(set.exercise, locale)}
            />
          )}
        </div>
      )}

      {state.stage === "rest" && set && record && (
        <div className="p-5 md:p-8">
          <RestStep
            key={state.cursor}
            record={record}
            set={set}
            next={nextSet}
            advice={nextSet && nextSet.setNumber === 1 ? loadAdvice(history, nextSet.exercise, nextSet.targetReps) : null}
            voiceOn={voiceOn}
            restLeft={state.restLeft}
            onFeel={onFeel}
            onLoad={(weightKg, rir) => dispatch({ type: "LOAD", weightKg, rir })}
            onAdd={(seconds) => dispatch({ type: "ADD_REST", seconds })}
            onSkip={() => dispatch({ type: "SKIP_REST" })}
          />
        </div>
      )}

      {state.stage === "done" && (
        <>
          <PageHeader eyebrow={t("co.app.summary")} title={t("co.app.doneTitle")} description={t("co.app.goalLine", { goal: t(GOAL_KEY[state.goal].label) })} />
          <div className="p-5 md:p-8">
            <DoneStep
              goal={state.goal}
              records={state.records}
              kcal={doneKcal}
              onRestart={() => dispatch({ type: "ABORT" })}
            />
          </div>
        </>
      )}
    </>
  );
}

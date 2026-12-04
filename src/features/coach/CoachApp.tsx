"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useTodayKey } from "@/hooks/useTodayKey";
import { EXERCISES as LIBRARY_EXERCISES } from "@/data/exercises";
import { cooldownFor, WARMUP_MOVES } from "@/lib/session/warmup";
import type { MuscleGroup } from "@/types/exercise";
import { MovementStep } from "./MovementStep";
import { adjustForInjuries, INJURY_KEY, isZoneList, toggleZone } from "@/lib/session/injury";
import { adjustForEquipment } from "@/lib/session/equipment";
import { isOnboarding, ONBOARDING_KEY, type Onboarding } from "@/lib/onboarding/onboarding";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { playSfx, unlockSfx } from "./sfx";
import { unlockSpeech } from "./speech";
import { focusForDate } from "@/lib/session/week";
import { PageHeader } from "@/components/ui/PageHeader";
import { EXERCISES, isExerciseEnabled, type ExerciseId } from "@/lib/pose/exercises";
import { useExerciseTuning } from "./useExerciseTuning";
import { Card } from "@/components/ui/Card";
import { TODAY_EXERCISES } from "@/lib/session/plan";
import { buildCustomSets, GOALS, type Goal, type SetPlan } from "@/lib/session/plan";
import { createWorkout, workoutReducer, type Feeling } from "@/lib/session/workout";
import { saveFeeling } from "@/lib/storage";
import { HISTORY_KEY, isSessionRecord, progressionTargets, type SessionRecord } from "@/lib/progress/history";
import { flattenRoutine, isRoutineList, ROUTINES_KEY, type Routine } from "@/lib/routine/routine";
import { CameraStage, type SourceChoice } from "./CameraStage";
import { DoneStep } from "./DoneStep";
import { PlanStep, type QuickWorkout } from "./PlanStep";
import { RestStep } from "./RestStep";
import { SourcePicker } from "./SourcePicker";
import { usePoseLandmarker } from "./useMediaPipe";
import { useStoredValue } from "@/hooks/useStoredValue";

const GOAL_KEY = "gymcoach.goal.v1";
const VOICE_KEY = "gymcoach.voice.v1";
const SFX_KEY = "gymcoach.sfx.v1";
const isGoal = (v: unknown): v is Goal => typeof v === "string" && v in GOALS;
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);
const EMPTY_HISTORY: SessionRecord[] = [];
const EMPTY_ZONES: InjuryZone[] = [];

// Điều phối 4 bước của buổi tập: lộ trình → vào vị trí → đang tập → nghỉ & tổng kết
// Chờ tải tinh chỉnh ngưỡng xong rồi mới dựng buổi tập, để mọi lượt đếm dùng đúng cấu hình
export function CoachApp(props: { initialExercise?: ExerciseId; routineId?: string }) {
  const ready = useExerciseTuning();
  if (!ready) return <div className="p-8 text-sm text-muted">Đang chuẩn bị buổi tập…</div>;
  return <CoachAppInner {...props} />;
}

function CoachAppInner({ initialExercise, routineId }: { initialExercise?: ExerciseId; routineId?: string }) {
  const model = usePoseLandmarker();
  const [goal, chooseGoal] = useStoredValue<Goal>(GOAL_KEY, isGoal, "base");
  const [voiceOn, setVoiceOn] = useStoredValue<boolean>(VOICE_KEY, isBool, true);
  const [sfxOn, setSfxOn] = useStoredValue<boolean>(SFX_KEY, isBool, true);
  const [injuries, setInjuries] = useStoredValue<InjuryZone[]>(INJURY_KEY, isZoneList, EMPTY_ZONES);
  const [onboarding] = useStoredValue<Onboarding | null>(ONBOARDING_KEY, (v): v is Onboarding | null => v === null || isOnboarding(v), null);
  const toggleVoice = () => {
    // Bật tiếng là một lần chạm: mở khoá giọng nói ngay tại đây
    if (!voiceOn) unlockSpeech();
    setVoiceOn(!voiceOn);
  };
  const [choice, setChoice] = useState<SourceChoice | null>(null);
  const [state, dispatch] = useReducer(workoutReducer, undefined, () => createWorkout("base"));
  const [history, setHistory] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY_HISTORY);
  // Mục tiêu đã tăng theo cảm nhận "Nhẹ" của buổi trước
  const targets = useMemo(() => progressionTargets(history), [history]);
  const [routines] = useStoredValue<Routine[]>(ROUTINES_KEY, isRoutineList, []);
  const routine = routineId ? routines.find((r) => r.id === routineId) : undefined;
  const startedAt = useRef<string>(new Date().toISOString());
  const savedRef = useRef(false);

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
        };
      }),
    };
    setHistory([...history, record].slice(-300));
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

  // Bài được chọn từ thư viện lên đầu buổi, các bài còn lại giữ thứ tự mặc định
  const todayKey = useTodayKey();
  const focus = todayKey ? focusForDate(todayKey) : null;
  // Thay các bài đụng vùng đau bằng bài an toàn trước khi ghép với bài được chọn từ thư viện
  const basePlan: readonly ExerciseId[] = focus ? focus.exercises : TODAY_EXERCISES;
  const adjusted = adjustForInjuries(basePlan, injuries);
  const byEquip = adjustForEquipment(adjusted.exercises, onboarding?.equipment ?? "gym");
  // Bài bị admin tắt không đưa vào buổi tập
  const todayList: readonly ExerciseId[] = byEquip.exercises.filter((id) => isExerciseEnabled(id));
  const exercises = initialExercise
    ? [initialExercise, ...todayList.filter((e) => e !== initialExercise)]
    : [...todayList];

  const start = () => {
    setChoice(null);
    startedAt.current = new Date().toISOString();
    dispatch({ type: "START", goal, exercises, overrides: targets });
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
        <MovementStep eyebrow="Khởi động · 2–3 phút" title="Chuẩn bị cơ thể" moves={WARMUP_MOVES} sfxOn={sfxOn} onDone={finishWarmup} onSkip={finishWarmup} />
      </div>
    );
  }
  if (showCooldown) {
    return (
      <div className="p-5 md:p-8">
        <MovementStep
          eyebrow="Giãn cơ · sau buổi tập"
          title="Thả lỏng cơ bắp"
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
            eyebrow="Lộ trình tuần"
            title="AI Tập Luyện"
            description="Chọn mục tiêu, vào vị trí rồi bắt đầu. AI sẽ đếm rep chuẩn và nhắc khi form sai."
          />
          <div className="p-5 md:p-8">
            {routineId && (
              <Card className="mb-5 flex flex-col gap-3">
                {routine ? (
                  <>
                    <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Buổi của bạn</div>
                    <div className="font-bold">{routine.name}</div>
                    <div className="text-sm text-muted">{routine.items.map((i) => EXERCISES[i.exercise].name).join(" → ")}</div>
                    <button type="button" disabled={model.status !== "ready"} onClick={() => beginWith(() => startRoutine(routine))} className="rounded-full bg-accent px-4 py-3 text-sm font-black text-accent-ink disabled:opacity-40">
                      Tập buổi này
                    </button>
                  </>
                ) : (
                  <div className="text-sm text-muted">Không tìm thấy buổi tập này trên trình duyệt. Tạo lại trong Thư viện.</div>
                )}
              </Card>
            )}
            <PlanStep goal={goal} onGoal={chooseGoal} model={model} onStart={() => beginWith(start)} onQuickStart={(q) => beginWith(() => startQuick(q))} exercises={exercises} targets={targets} focusLabel={focus?.label} injuries={injuries} onToggleInjury={(z) => setInjuries(toggleZone(injuries, z))} adjustments={[...adjusted.adjustments, ...byEquip.adjustments]} onTimeBoxStart={(sets) => beginWith(() => startTimeBox(sets))} defaultMinutes={onboarding?.minutesPerSession} />
          </div>
        </>
      )}

      {showHeader && set && state.stage !== "done" && (
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3 md:px-8">
          <div className="text-sm">
            <span className="font-bold text-accent">{EXERCISES[set.exercise].name}</span>
            <span className="text-muted">
              {" "}· hiệp {set.setNumber}/{set.setsTotal} · bước {state.cursor + 1}/{state.sets.length}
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
            Thoát
          </button>
        </div>
      )}

      {(state.stage === "calibrate" || state.stage === "active") && set && (
        <div className="p-5 md:p-8">
          {model.status !== "ready" ? (
            <div className="mx-auto max-w-md rounded-xl border border-border px-3 py-2 text-sm text-muted">
              {model.status === "error" ? model.message : "Đang tải mô hình AI…"}
            </div>
          ) : choice === null ? (
            <>
              <div className="mx-auto mb-4 max-w-md text-center">
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Vào vị trí</div>
                <p className="mt-1 text-sm text-muted">Chọn nguồn hình. Khi thấy đủ toàn thân, AI sẽ đếm ngược 3-2-1.</p>
              </div>
              <SourcePicker onPick={setChoice} />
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
              cameraTip={LIBRARY_EXERCISES.find((e) => e.id === set.exercise)?.cameraTip}
            />
          )}
        </div>
      )}

      {state.stage === "rest" && set && record && (
        <div className="p-5 md:p-8">
          <RestStep
            record={record}
            set={set}
            next={nextSet}
            restLeft={state.restLeft}
            onFeel={onFeel}
            onAdd={(seconds) => dispatch({ type: "ADD_REST", seconds })}
            onSkip={() => dispatch({ type: "SKIP_REST" })}
          />
        </div>
      )}

      {state.stage === "done" && (
        <>
          <PageHeader eyebrow="Tổng kết" title="Buổi tập xong" description={`Mục tiêu: ${GOALS[state.goal].label}.`} />
          <div className="p-5 md:p-8">
            <DoneStep
              goal={state.goal}
              records={state.records}
              onRestart={() => dispatch({ type: "ABORT" })}
            />
          </div>
        </>
      )}
    </>
  );
}

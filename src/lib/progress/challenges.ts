// Thử thách ngắn hạn và huy hiệu, tính từ lịch sử buổi tập. Hàm thuần: truyền `now` vào, không đọc giờ hệ thống.
import type { ExerciseId } from "../pose/exercises";
import { currentStreak, localDateKey, trainedDays, type SessionRecord } from "./history";
import type { MessageKey } from "../i18n/i18n";

/** Tiêu đề, mô tả và đơn vị là khoá dịch; `params` điền vào chỗ {days}. */
export interface ChallengeDef {
  id: string;
  titleKey: MessageKey;
  descKey: MessageKey;
  unitKey: MessageKey;
  params: Record<string, number>;
  target: number;
  progress: (sessions: readonly SessionRecord[], now: Date) => number;
}

export interface ChallengeStatus {
  id: string;
  titleKey: MessageKey;
  descKey: MessageKey;
  unitKey: MessageKey;
  params: Record<string, number>;
  target: number;
  progress: number;
  done: boolean;
  /** Phần trăm hoàn thành, tối đa 100 để thanh tiến độ không tràn. */
  pct: number;
}

/** Số ngày liên tiếp có ít nhất một hiệp của bài này có kết quả chuẩn (rep hoặc giây). */
export function consecutiveDaysOf(sessions: readonly SessionRecord[], now: Date, exercise: ExerciseId): number {
  const days = new Set<string>();
  for (const s of sessions) {
    for (const set of s.sets) {
      if (set.exercise === exercise && set.validReps > 0) days.add(localDateKey(new Date(s.startedAt)));
    }
  }
  return currentStreak(days, now);
}

/** Tổng số rep (hoặc giây) chuẩn của một bài trong toàn bộ lịch sử. */
export function totalValidOf(sessions: readonly SessionRecord[], exercise: ExerciseId): number {
  let sum = 0;
  for (const s of sessions) for (const set of s.sets) if (set.exercise === exercise) sum += set.validReps;
  return sum;
}

const streakChallenge = (days: number): ChallengeDef => ({
  id: `streak-${days}`,
  titleKey: "ch.streak.title",
  descKey: "ch.streak.desc",
  params: { days },
  unitKey: "ch.unit.day",
  target: days,
  progress: (sessions, now) => currentStreak(trainedDays(sessions), now),
});

export const CHALLENGES: readonly ChallengeDef[] = [
  streakChallenge(7),
  streakChallenge(14),
  streakChallenge(30),
  {
    id: "plank-7",
    titleKey: "ch.plank.title",
    descKey: "ch.plank.desc",
    params: {},
    target: 7,
    unitKey: "ch.unit.day",
    progress: (sessions, now) => consecutiveDaysOf(sessions, now, "plank"),
  },
  {
    id: "squat-500",
    titleKey: "ch.squat.title",
    descKey: "ch.squat.desc",
    params: {},
    target: 500,
    unitKey: "ch.unit.rep",
    progress: (sessions) => totalValidOf(sessions, "squat"),
  },
  {
    id: "pushup-100",
    titleKey: "ch.pushup.title",
    descKey: "ch.pushup.desc",
    params: {},
    target: 100,
    unitKey: "ch.unit.rep",
    progress: (sessions) => totalValidOf(sessions, "pushup"),
  },
];

export function evaluateChallenges(sessions: readonly SessionRecord[], now: Date, defs: readonly ChallengeDef[] = CHALLENGES): ChallengeStatus[] {
  return defs.map((d) => {
    const progress = d.progress(sessions, now);
    return {
      id: d.id,
      titleKey: d.titleKey,
      descKey: d.descKey,
      unitKey: d.unitKey,
      params: d.params,
      target: d.target,
      progress,
      done: progress >= d.target,
      pct: Math.min(100, Math.round((progress / d.target) * 100)),
    };
  });
}

/** Huy hiệu là các thử thách đã hoàn thành. */
export function earnedBadges(statuses: readonly ChallengeStatus[]): ChallengeStatus[] {
  return statuses.filter((s) => s.done);
}

// Thử thách ngắn hạn và huy hiệu, tính từ lịch sử buổi tập. Hàm thuần: truyền `now` vào, không đọc giờ hệ thống.
import type { ExerciseId } from "../pose/exercises";
import { currentStreak, localDateKey, trainedDays, type SessionRecord } from "./history";

export interface ChallengeDef {
  id: string;
  title: string;
  description: string;
  target: number;
  unit: string;
  progress: (sessions: readonly SessionRecord[], now: Date) => number;
}

export interface ChallengeStatus {
  id: string;
  title: string;
  description: string;
  unit: string;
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
  title: `Chuỗi ${days} ngày`,
  description: `Tập ít nhất một buổi mỗi ngày trong ${days} ngày liên tiếp.`,
  target: days,
  unit: "ngày",
  progress: (sessions, now) => currentStreak(trainedDays(sessions), now),
});

export const CHALLENGES: readonly ChallengeDef[] = [
  streakChallenge(7),
  streakChallenge(14),
  streakChallenge(30),
  {
    id: "plank-7",
    title: "Plank 7 ngày không đứt",
    description: "Mỗi ngày tập plank có giây giữ chuẩn, liên tiếp 7 ngày.",
    target: 7,
    unit: "ngày",
    progress: (sessions, now) => consecutiveDaysOf(sessions, now, "plank"),
  },
  {
    id: "squat-500",
    title: "500 Squat chuẩn",
    description: "Cộng dồn số rep squat đạt chuẩn qua mọi buổi.",
    target: 500,
    unit: "rep chuẩn",
    progress: (sessions) => totalValidOf(sessions, "squat"),
  },
  {
    id: "pushup-100",
    title: "100 Chống đẩy chuẩn",
    description: "Cộng dồn số rep chống đẩy đạt chuẩn qua mọi buổi.",
    target: 100,
    unit: "rep chuẩn",
    progress: (sessions) => totalValidOf(sessions, "pushup"),
  },
];

export function evaluateChallenges(sessions: readonly SessionRecord[], now: Date, defs: readonly ChallengeDef[] = CHALLENGES): ChallengeStatus[] {
  return defs.map((d) => {
    const progress = d.progress(sessions, now);
    return {
      id: d.id,
      title: d.title,
      description: d.description,
      unit: d.unit,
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

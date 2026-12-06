// Ghép gym buddy: cùng mục tiêu hoặc cùng khu vực, và trình độ gần nhau. Hàm thuần, không đọc kho dữ liệu.
// Chỉ người đã bật "tìm bạn tập" mới được xem xét. Khu vực là chuỗi do người dùng tự nhập, không phải toạ độ.
import type { Goal } from "../session/plan";
import type { FitnessLevel } from "../onboarding/onboarding";

export const BUDDY_AREA_MAX = 80;
export const BUDDY_LEVELS: readonly FitnessLevel[] = ["beginner", "intermediate", "advanced"];
const GOAL_IDS: readonly Goal[] = ["base", "fatloss", "muscle"];

export interface BuddyProfile {
  optIn: boolean;
  goal: Goal;
  level: FitnessLevel;
  area: string;
  updatedAt: string;
}

export interface BuddyCandidate {
  email: string;
  name: string;
  profile: BuddyProfile;
}

export function normalizeArea(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Kiểm tra dữ liệu hồ sơ đọc từ kho. Không tin dữ liệu chưa kiểm tra. */
export function isBuddyProfile(v: unknown): v is BuddyProfile {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.optIn === "boolean" &&
    GOAL_IDS.includes(o.goal as Goal) &&
    BUDDY_LEVELS.includes(o.level as FitnessLevel) &&
    typeof o.area === "string" &&
    o.area.length <= BUDDY_AREA_MAX &&
    typeof o.updatedAt === "string"
  );
}

/**
 * Điểm ghép giữa hai người, hoặc null nếu không nên ghép.
 * Không ghép khi chưa bật tham gia, hoặc trình độ cách nhau từ hai bậc trở lên.
 * Cần cùng mục tiêu hoặc cùng khu vực. Cùng khu vực được nhiều điểm hơn vì đi tập dễ hơn.
 */
export function matchScore(me: BuddyProfile, other: BuddyProfile): number | null {
  if (!me.optIn || !other.optIn) return null;
  const gap = Math.abs(BUDDY_LEVELS.indexOf(me.level) - BUDDY_LEVELS.indexOf(other.level));
  if (gap > 1) return null;
  const sameGoal = me.goal === other.goal;
  const sameArea = normalizeArea(me.area) !== "" && normalizeArea(me.area) === normalizeArea(other.area);
  if (!sameGoal && !sameArea) return null;
  let score = 0;
  if (sameGoal) score += 2;
  if (sameArea) score += 3;
  if (gap === 0) score += 1;
  return score;
}

/** Danh sách gợi ý đã sắp xếp, bỏ chính người dùng và người không đủ điều kiện. */
export function rankBuddies(me: BuddyProfile, meEmail: string, candidates: readonly BuddyCandidate[], limit = 10): (BuddyCandidate & { score: number })[] {
  return candidates
    .filter((c) => c.email !== meEmail)
    .map((c) => ({ ...c, score: matchScore(me, c.profile) }))
    .filter((c): c is BuddyCandidate & { score: number } => c.score !== null)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
}

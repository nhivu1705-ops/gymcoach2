// Bản đồ nhóm cơ: đếm hiệp và số ngày tập theo vùng trong N ngày gần nhất. Hàm thuần.
import type { ExerciseId } from "../pose/exercises";
import { localDateKey, type SessionRecord } from "./history";

export type RegionId = "chest" | "arms" | "core" | "back" | "hips" | "legs";

export const REGIONS: readonly { id: RegionId; label: string }[] = [
  { id: "chest", label: "Ngực" },
  { id: "arms", label: "Vai & Tay" },
  { id: "core", label: "Bụng" },
  { id: "back", label: "Lưng" },
  { id: "hips", label: "Hông & Mông" },
  { id: "legs", label: "Chân" },
];

/** Vùng cơ mà mỗi bài AI tác động chính. Bài nào cũng có ít nhất một vùng. */
export const EXERCISE_REGIONS: Record<ExerciseId, readonly RegionId[]> = {
  "burpee": ["legs","hips"],
  "sissy-squat": ["legs"],
  "archer-push-up": ["chest","arms"],
  "kettlebell-swing": ["legs","hips","back"],
  "cable-crunch": ["core"],
  "face-pull": ["arms","back"],
  "ab-wheel": ["core"],
  "cable-crossover": ["chest"],
  "bulgarian-split-squat": ["legs","hips"],
  "lateral-lunge": ["legs","hips"],
  "curtsy-lunge": ["legs","hips"],
  "dumbbell-pullover": ["back","chest"],
  "cuban-press": ["arms"],
  "side-lying-rear-delt-raise": ["arms","back"],
  "chest-supported-row": ["back","arms"],
  "spider-curl": ["arms"],
  "scaption-raise": ["arms"],
  "dumbbell-snatch": ["arms","legs"],
  "incline-dumbbell-curl": ["arms"],
  "towel-door-row": ["back","arms"],
  "prone-pulldown": ["back","arms"],
  "calf-raise": ["legs"],
  "cat-cow": ["back","core"],
  "cobra": ["back","core"],
  "pigeon-pose": ["legs","hips"],
  "bird-dog": ["back","core"],
  "russian-twist": ["core"],
  "plank-shoulder-tap": ["core","chest"],
  "body-up": ["core","arms"],
  "towel-curl": ["legs"],
  "farmers-carry": ["core","arms"],
  "overhead-carry": ["arms","core"],
  "wrist-curl": ["arms"],
  "dumbbell-shrug": ["back","arms"],
  "dumbbell-side-bend": ["core"],
  "reverse-hyper": ["hips","back"],
  "prone-y-raise": ["back","arms"],
  "brisk-walk": ["legs"],
  "jump-rope": ["legs"],
  "stationary-cycling": ["legs"],
  "scapula-push-up": ["chest","arms"],
  "superman": ["back","core"],
  "incline-dumbbell-press": ["chest", "arms"],
  "neutral-grip-dumbbell-press": ["chest", "arms"],
  "arnold-press": ["arms", "chest"],
  "dumbbell-fly": ["chest"],
  "incline-dumbbell-fly": ["chest"],
  "rear-delt-fly": ["back", "arms"],
  "upright-row": ["arms", "back"],
  "triceps-kickback": ["arms"],
  "incline-push-up": ["chest", "arms"],
  "cossack-squat": ["legs", "hips"],
  "dead-bug": ["core"],
  "mountain-climber": ["core", "legs"],
  "tree-pose": ["legs", "hips"],
  "calf-stretch": ["legs"],
  "triangle-pose": ["legs", "hips"],
  squat: ["legs", "hips"],
  "chair-squat": ["legs", "hips"],
  "step-up": ["legs", "hips"],
  crunch: ["core"],
  "pike-pushup": ["chest", "arms"],
  "tricep-dip": ["arms"],
  "sumo-squat": ["legs", "hips"],
  lunge: ["legs", "hips"],
  "wall-sit": ["legs"],
  "glute-bridge": ["hips", "back"],
  "romanian-deadlift": ["back", "hips"],
  "donkey-kick": ["hips", "back"],
  "side-leg-raise": ["hips"],
  pushup: ["chest", "arms"],
  "bicep-curl": ["arms"],
  "overhead-press": ["arms"],
  "lateral-raise": ["arms"],
  plank: ["core", "arms"],
  "lying-leg-raise": ["core"],
  "high-knees": ["core", "legs"],
  "jumping-jack": ["legs", "arms"],
  "single-leg-squat": ["legs", "hips"],
  "reverse-lunge": ["legs", "hips"],
  "split-squat": ["legs", "hips"],
  "single-leg-bridge": ["hips", "back"],
  "single-leg-rdl": ["back", "hips"],
  "decline-push-up": ["chest", "arms"],
  "close-grip-push-up": ["arms", "chest"],
  "kneeling-push-up": ["chest", "arms"],
  "hammer-curl": ["arms"],
  "concentration-curl": ["arms"],
  "zottman-curl": ["arms"],
  "front-raise": ["arms"],
  "dumbbell-row": ["back", "arms"],
  "dumbbell-floor-press": ["chest", "arms"],
  "side-plank": ["core"],
  "chair-pose": ["legs", "hips"],
  "warrior-two": ["legs", "hips"],
  "downward-dog": ["back", "arms"],
  "child-pose": ["back", "hips"],
  "seated-forward-fold": ["back", "hips"],
  "hip-flexor-stretch": ["hips", "legs"],
  "quad-stretch": ["legs"],
  "knee-to-chest": ["core", "hips"],
  "bench-press": ["chest", "arms"],
  "lat-pulldown": ["back", "arms"],
  "seated-cable-row": ["back", "arms"],
  "hip-thrust": ["hips", "back"],
  "leg-press": ["legs", "hips"],
  "pull-up": ["back", "arms"],
  "dips": ["chest", "arms"],
  "triceps-pushdown": ["arms"],
  "overhead-triceps-extension": ["arms"],
  "barbell-row": ["back", "arms"],
  "deadlift": ["back", "hips"],
  "inverted-row": ["back", "arms"],
};

export type HeatLevel = "untrained" | "low" | "high";

export interface RegionStat {
  id: RegionId;
  label: string;
  /** Tổng số hiệp tập vùng này trong khoảng thời gian. */
  sets: number;
  /** Số ngày khác nhau có tập vùng này. */
  days: number;
  /** untrained: 0 ngày, low: 1 ngày (màu lime đậm), high: từ 2 ngày (màu lime nhạt). */
  level: HeatLevel;
}

/** Các khoá YYYY-MM-DD của `windowDays` ngày kết thúc tại todayKey (gồm cả hôm nay). */
export function windowKeys(todayKey: string, windowDays: number): string[] {
  const [y, m, d] = todayKey.split("-").map(Number);
  const keys: string[] = [];
  for (let i = windowDays - 1; i >= 0; i--) {
    keys.push(localDateKey(new Date(y, m - 1, d - i, 12)));
  }
  return keys;
}

export function levelFor(days: number): HeatLevel {
  if (days <= 0) return "untrained";
  if (days === 1) return "low";
  return "high";
}

export function muscleHeatStats(sessions: readonly SessionRecord[], todayKey: string, windowDays = 7): RegionStat[] {
  const keys = new Set(windowKeys(todayKey, windowDays));
  const sets: Record<RegionId, number> = { chest: 0, arms: 0, core: 0, back: 0, hips: 0, legs: 0 };
  const days: Record<RegionId, Set<string>> = { chest: new Set(), arms: new Set(), core: new Set(), back: new Set(), hips: new Set(), legs: new Set() };

  for (const session of sessions) {
    const day = localDateKey(new Date(session.startedAt));
    if (!keys.has(day)) continue;
    for (const set of session.sets) {
      for (const region of EXERCISE_REGIONS[set.exercise] ?? []) {
        sets[region] += 1;
        days[region].add(day);
      }
    }
  }

  return REGIONS.map((r) => ({
    id: r.id,
    label: r.label,
    sets: sets[r.id],
    days: days[r.id].size,
    level: levelFor(days[r.id].size),
  }));
}

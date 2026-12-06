// Xuất và nhập toàn bộ dữ liệu app dạng JSON. Kiểm tra kỹ trước khi ghi đè. Hàm thuần, nhận store làm tham số.
import { isSessionRecord, type SessionRecord } from "../progress/history";
import { isFavoriteList } from "../nutrition/plan-tools";
import { isFoodLog } from "../nutrition/food-log";
import { isRoutineList, type Routine } from "../routine/routine";
import { GOALS } from "../session/plan";
import { isZoneList } from "../session/injury";
import { isBodyList } from "../body/body";
import { isWaterDay } from "../nutrition/water";
import { isOnboarding } from "../onboarding/onboarding";
import { isSorenessList } from "../recovery/soreness";
import { isMistakeList } from "../mistakes/mistakes";
import { isCardioList } from "../cardio/store";
import { isGoalsValue } from "../progress/goals";
import { isVoicePref } from "../voice/prefs";
import { isChatMessageList } from "../coach-chat/history";
import { EXERCISES } from "../pose/exercises";
import type { StorageLike } from "../storage";
import { writeJSON } from "../storage";
import { isReminderPref, REMINDER_KEY } from "../reminder/reminder";
import { DAILY_CONTEXT_KEY, isDailyOverrides } from "../planner/daily-context";
import { DAILY_VARIANT_KEY, isStoredVariant } from "../planner/today-plan";
import { isProgram, PROGRAM_KEY } from "../program/program";
import { DAILY_KEY, isDailyEntryList } from "../daily/entries";
import { isMoves, MOVES_KEY } from "../daily/schedule";
import { isTempChangeList, TEMP_CHANGES_KEY } from "../session/temporary";
import { isMemoryList, MEMORY_KEY } from "../coach-chat/memory";

export const BACKUP_VERSION = 1;

export const BACKUP_KEYS = {
  history: "gymcoach.history.v1",
  routines: "gymcoach.routines.v1",
  profile: "gymcoach.profile.v1",
  favMeals: "gymcoach.favMeals.v1",
  feelings: "gymcoach.feelings.v1",
  goal: "gymcoach.goal.v1",
  voice: "gymcoach.voice.v1",
  eaten: "gymcoach.eaten.v1",
  foodLog: "gymcoach.foodlog.v1",
  injuries: "gymcoach.injuries.v1",
  body: "gymcoach.body.v1",
  water: "gymcoach.water.v1",
  onboarding: "gymcoach.onboarding.v2",
  soreness: "gymcoach.soreness.v1",
  mistakes: "gymcoach.mistakes.v1",
  exerciseGoals: "gymcoach.exercisegoals.v1",
  cardio: "gymcoach.cardio.v1",
  voicePref: "gymcoach.voicepref.v1",
  chat: "gymcoach.chat.v1",
  reminder: REMINDER_KEY,
  dailyContext: DAILY_CONTEXT_KEY,
  dailyVariant: DAILY_VARIANT_KEY,
  program: PROGRAM_KEY,
  daily: DAILY_KEY,
  moves: MOVES_KEY,
  tempChanges: TEMP_CHANGES_KEY,
  coachMemory: MEMORY_KEY,
} as const;
export type BackupName = keyof typeof BACKUP_KEYS;

export interface BackupFile {
  app: "gymcoach";
  version: number;
  exportedAt: string;
  data: Partial<Record<BackupName, unknown>>;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const isProfile = (v: unknown): boolean =>
  isObj(v) &&
  (v.sex === "male" || v.sex === "female") &&
  typeof v.age === "number" &&
  typeof v.heightCm === "number" &&
  typeof v.weightKg === "number" &&
  typeof v.frequency === "string" &&
  typeof v.goal === "string";

const isFeeling = (v: unknown): boolean =>
  isObj(v) &&
  typeof v.at === "string" &&
  typeof v.exercise === "string" &&
  v.exercise in EXERCISES &&
  typeof v.setNumber === "number" &&
  ["light", "moderate", "hard"].includes(v.feeling as string) &&
  typeof v.validReps === "number" &&
  typeof v.totalAttempts === "number";

const VALIDATORS: Record<BackupName, (v: unknown) => boolean> = {
  history: (v) => Array.isArray(v) && v.every(isSessionRecord),
  routines: (v) => isRoutineList(v),
  profile: isProfile,
  favMeals: (v) => isFavoriteList(v),
  feelings: (v) => Array.isArray(v) && v.every(isFeeling),
  goal: (v) => typeof v === "string" && v in GOALS,
  voice: (v) => typeof v === "boolean",
  eaten: (v) => v === null || (isObj(v) && typeof v.date === "string" && Array.isArray(v.slots)),
  foodLog: (v) => isFoodLog(v),
  injuries: (v) => isZoneList(v),
  body: (v) => isBodyList(v),
  water: (v) => v === null || isWaterDay(v),
  onboarding: (v) => v === null || isOnboarding(v),
  soreness: (v) => isSorenessList(v),
  mistakes: (v) => isMistakeList(v),
  exerciseGoals: (v) => isGoalsValue(v),
  cardio: (v) => isCardioList(v),
  voicePref: (v) => isVoicePref(v),
  chat: (v) => v === null || isChatMessageList(v),
  reminder: (v) => isReminderPref(v),
  dailyContext: (v) => isDailyOverrides(v),
  dailyVariant: (v) => isStoredVariant(v),
  program: (v) => v === null || isProgram(v),
  daily: (v) => isDailyEntryList(v),
  moves: (v) => isMoves(v),
  tempChanges: (v) => isTempChangeList(v),
  coachMemory: (v) => isMemoryList(v),
};

/** Đọc toàn bộ dữ liệu hiện có và đóng gói thành một file. */
export function buildBackup(store: StorageLike, now: Date): BackupFile {
  const data: Partial<Record<BackupName, unknown>> = {};
  for (const name of Object.keys(BACKUP_KEYS) as BackupName[]) {
    const raw = store.getItem(BACKUP_KEYS[name]);
    if (raw === null) continue;
    try {
      data[name] = JSON.parse(raw);
    } catch {
      // bỏ qua mục hỏng khi xuất, không làm hỏng cả file
    }
  }
  return { app: "gymcoach", version: BACKUP_VERSION, exportedAt: now.toISOString(), data };
}

export interface BackupSummary {
  sessions: number;
  routines: number;
  favorites: number;
  feelings: number;
  hasProfile: boolean;
}

/** Kiểm tra file trước khi ghi đè. Trả về dữ liệu đã kiểm tra và bản tóm tắt, hoặc danh sách lỗi. */
export function validateBackup(raw: unknown): { ok: true; data: Partial<Record<BackupName, unknown>>; summary: BackupSummary } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (!isObj(raw)) return { ok: false, errors: ["File không đúng định dạng."] };
  if (raw.app !== "gymcoach") errors.push("File này không phải bản sao lưu của GymCoach.");
  if (raw.version !== BACKUP_VERSION) errors.push(`Phiên bản sao lưu không được hỗ trợ (${String(raw.version)}).`);
  if (!isObj(raw.data)) {
    errors.push("Thiếu phần dữ liệu.");
    return { ok: false, errors };
  }
  const data: Partial<Record<BackupName, unknown>> = {};
  for (const [key, value] of Object.entries(raw.data)) {
    if (!(key in BACKUP_KEYS)) {
      errors.push(`Mục không rõ: ${key}.`);
      continue;
    }
    const name = key as BackupName;
    if (!VALIDATORS[name](value)) {
      errors.push(`Dữ liệu "${name}" bị hỏng hoặc sai định dạng.`);
      continue;
    }
    data[name] = value;
  }
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    data,
    summary: {
      sessions: Array.isArray(data.history) ? (data.history as SessionRecord[]).length : 0,
      routines: Array.isArray(data.routines) ? (data.routines as Routine[]).length : 0,
      favorites: Array.isArray(data.favMeals) ? (data.favMeals as unknown[]).length : 0,
      feelings: Array.isArray(data.feelings) ? (data.feelings as unknown[]).length : 0,
      hasProfile: data.profile !== undefined,
    },
  };
}

/** Ghi các mục đã kiểm tra vào bộ nhớ. Trả về số mục ghi thành công. Gọi sau khi validateBackup. */
export function restoreBackup(data: Partial<Record<BackupName, unknown>>, store: StorageLike): { written: number; failed: BackupName[] } {
  const failed: BackupName[] = [];
  let written = 0;
  for (const name of Object.keys(data) as BackupName[]) {
    if (writeJSON(BACKUP_KEYS[name], data[name], store)) written += 1;
    else failed.push(name);
  }
  return { written, failed };
}

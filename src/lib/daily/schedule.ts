// Lịch buổi tập theo lộ trình, kèm các buổi đã dời sang ngày khác. Hàm thuần.
import { sessionDates } from "../program/calendar";
import type { Program } from "../program/program";

export const MOVES_KEY = "gymcoach.moves.v1";

/** Buổi đã dời: mã buổi (ví dụ "w0d1") -> ngày mới YYYY-MM-DD. */
export type Moves = Record<string, string>;

export interface ScheduledSession {
  id: string;
  week: number;
  day: number;
  date: string;
  label: string;
  /** Ngày gốc theo lộ trình, khác với `date` khi buổi đã được dời. */
  originalDate: string;
}

export const sessionId = (week: number, day: number): string => `w${week}d${day}`;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isMoves(v: unknown): v is Moves {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.entries(v as Record<string, unknown>).every(([k, d]) => /^w\d+d\d+$/.test(k) && typeof d === "string" && DATE_RE.test(d));
}

/** Toàn bộ buổi của lộ trình, đã áp dụng các lần dời, sắp theo ngày. */
export function scheduledSessions(program: Program | null, moves: Moves): ScheduledSession[] {
  if (!program) return [];
  return sessionDates(program, program.createdAt)
    .map((s) => {
      const id = sessionId(s.week, s.day);
      return {
        id,
        week: s.week,
        day: s.day,
        date: moves[id] ?? s.date,
        originalDate: s.date,
        label: program.weeks[s.week].days[s.day].label,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

/** Dời một buổi sang ngày khác. Dời về đúng ngày gốc thì bỏ lần dời. */
export function moveSession(moves: Moves, id: string, date: string, originalDate: string): Moves {
  const next = { ...moves };
  if (date === originalDate) delete next[id];
  else next[id] = date;
  return next;
}

/** Ngày không có buổi theo lịch nào (dùng để gợi ý chỗ dời buổi). */
export function freeDates(sessions: readonly ScheduledSession[], dates: readonly string[]): string[] {
  const taken = new Set(sessions.map((s) => s.date));
  return dates.filter((d) => !taken.has(d));
}

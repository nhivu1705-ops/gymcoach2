// Dữ liệu cho thẻ chia sẻ 9:16 sau buổi tập. Hàm thuần, không vẽ gì ở đây.
import { EXERCISES as AI_EXERCISES } from "../pose/exercises";
import { GOALS } from "../session/plan";
import { currentStreak, localDateKey, summarizeSession, trainedDays, type SessionRecord } from "./history";
import { muscleHeatStats } from "./heatmap";

export interface ShareCardData {
  title: string;
  dateLabel: string;
  validTotal: number;
  formPct: number;
  streak: number;
  exercises: string[];
  /** Các vùng cơ đã tập trong buổi, kèm số ngày trong cửa sổ một ngày. */
  regions: { label: string }[];
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Ngày dạng dd/mm/yyyy theo giờ địa phương. */
export function dateLabelOf(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function buildShareCard(session: SessionRecord, sessions: readonly SessionRecord[], now: Date): ShareCardData {
  const { validTotal, formPct } = summarizeSession(session);
  const day = localDateKey(new Date(session.startedAt));
  const regions = muscleHeatStats([session], day, 1)
    .filter((r) => r.sets > 0)
    .map((r) => ({ label: r.label }));
  const exercises = [...new Set(session.sets.map((s) => s.exercise))].map((id) => AI_EXERCISES[id].name);
  return {
    title: `Buổi ${GOALS[session.goal].label}`,
    dateLabel: dateLabelOf(session.startedAt),
    validTotal,
    formPct,
    streak: currentStreak(trainedDays(sessions), now),
    exercises,
    regions,
  };
}

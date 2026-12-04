// Chuyển một buổi tập thành văn bản để dán vào ghi chú hoặc chat. Hàm thuần.
import { EXERCISES } from "../pose/exercises";
import type { SessionRecord } from "./history";
import { summarizeSession } from "./history";

export function sessionAsText(s: SessionRecord): string {
  const { validTotal, attemptTotal, formPct } = summarizeSession(s);
  const date = new Date(s.startedAt);
  const pad = (n: number) => String(n).padStart(2, "0");
  const header = `Buổi tập ${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
  const lines = [header];
  const byExercise = new Map<string, SessionRecord["sets"]>();
  for (const set of s.sets) byExercise.set(set.exercise, [...(byExercise.get(set.exercise) ?? []), set]);
  for (const [id, sets] of byExercise) {
    const name = EXERCISES[id as keyof typeof EXERCISES]?.name ?? id;
    const detail = sets.map((x) => `${x.validReps}/${x.targetReps}`).join(", ");
    lines.push(`- ${name}: ${detail}`);
  }
  lines.push(`Tổng: ${validTotal} rep chuẩn trên ${attemptTotal} lần, form ${formPct}%`);
  return lines.join("\n");
}

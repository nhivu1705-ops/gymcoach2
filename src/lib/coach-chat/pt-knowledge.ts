// Ghép kiến thức PT và danh mục bài AI thành khối văn bản cho system prompt. Hàm thuần.
import { PT_KNOWLEDGE } from "@/data/pt-knowledge";
import { BASE_EXERCISES, type ExerciseId } from "../pose/exercises";
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { INJURY_SHORT, INJURY_ZONES } from "../session/injury";

/** Danh mục bài AI: mã, tên tiếng Việt, kiểu đếm, nhịp thở, lỗi hay gặp và vùng nên tránh. Lấy từ cấu hình thật. */
export function exerciseCatalog(): string[] {
  return (Object.keys(BASE_EXERCISES) as ExerciseId[]).map((id) => {
    const cfg = BASE_EXERCISES[id];
    const name = LIBRARY.find((e) => e.id === id)?.nameVi ?? cfg.name;
    const kind = cfg.mode === "hold" ? "giữ tư thế (tính giây)" : "đếm rep";
    const faults = cfg.faults.map((f) => f.label).join("; ");
    const avoid = cfg.avoidForInjuries?.length ? ` · tránh khi đau ${cfg.avoidForInjuries.map((z) => INJURY_SHORT[z]).join(", ")}` : "";
    const breath = cfg.breathing ? ` · nhịp thở: ${cfg.breathing}` : "";
    return `- ${id} (${name}, ${kind})${breath}${avoid}. Lỗi hay gặp: ${faults || "không có"}.`;
  });
}

/** Khối kiến thức đầy đủ cho system prompt. */
export function buildKnowledgeBlock(): string {
  const parts: string[] = ["KIẾN THỨC PT:"];
  for (const s of PT_KNOWLEDGE) {
    parts.push(`## ${s.title}`);
    for (const p of s.points) parts.push(`- ${p}`);
  }
  parts.push("## Danh mục bài AI của app (chỉ đề xuất các bài này khi lên buổi tập)");
  parts.push(...exerciseCatalog());
  parts.push(`## Vùng đau người dùng có thể chọn trong app: ${INJURY_ZONES.map((z) => INJURY_SHORT[z]).join(", ")}. App tự thay bài gây áp lực lên vùng đó.`);
  return parts.join("\n");
}

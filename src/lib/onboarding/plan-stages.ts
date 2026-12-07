import { EQUIPMENT_LABEL, type Onboarding } from "./onboarding";
import { INJURY_LABEL } from "@/lib/session/injury";
import { GOALS } from "@/lib/session/plan";

// Các dòng hiện trên màn chờ "đang tạo kế hoạch". Chỉ nhắc lại câu trả lời của người dùng,
// không đưa số liệu hay lời hứa kết quả nào.
export function planStages(o: Pick<Onboarding, "goal" | "daysPerWeek" | "equipment" | "injuries">): string[] {
  const lines = [
    `Mục tiêu: ${GOALS[o.goal].label}`,
    `Lịch: ${o.daysPerWeek} buổi mỗi tuần`,
    `Dụng cụ: ${EQUIPMENT_LABEL[o.equipment]}`,
    o.injuries.length > 0
      ? `Tránh bài tải vùng: ${o.injuries.map((z) => INJURY_LABEL[z]).join(", ")}`
      : "Không có vùng cần tránh",
    "Ghép bài theo trình độ và thời gian mỗi buổi",
  ];
  return lines;
}

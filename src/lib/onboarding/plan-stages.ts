import { EQUIPMENT_LABEL, type Equipment, type Onboarding } from "./onboarding";
import { INJURY_LABEL } from "@/lib/session/injury";
import { GOALS, type Goal } from "@/lib/session/plan";
import type { InjuryZone } from "@/lib/pose/exercises/types";

// Bản tiếng Anh giữ cùng cấu trúc dòng. Chuỗi tiếng Việt là mặc định để không đổi hành vi cũ.
const GOAL_EN: Record<Goal, string> = { base: "Improve your shape", fatloss: "Lose weight", muscle: "Gain muscle and size" };
const EQUIPMENT_EN: Record<Equipment, string> = { floor: "Mat only", dumbbell: "Dumbbells or a chair", gym: "Gym" };
const INJURY_EN: Record<InjuryZone, string> = { knee: "knee pain", wrist: "wrist pain", lowerBack: "lower back pain", shoulder: "shoulder pain" };

// Các dòng hiện trên màn chờ "đang tạo kế hoạch". Chỉ nhắc lại câu trả lời của người dùng,
// không đưa số liệu hay lời hứa kết quả nào.
export function planStages(o: Pick<Onboarding, "goal" | "daysPerWeek" | "equipment" | "injuries">, lang: "vi" | "en" = "vi"): string[] {
  if (lang === "en") {
    return [
      `Goal: ${GOAL_EN[o.goal]}`,
      `Schedule: ${o.daysPerWeek} sessions a week`,
      `Equipment: ${EQUIPMENT_EN[o.equipment]}`,
      o.injuries.length > 0 ? `Avoid loading: ${o.injuries.map((z) => INJURY_EN[z]).join(", ")}` : "No areas to avoid",
      "Exercises matched to your level and session length",
    ];
  }
  return [
    `Mục tiêu: ${GOALS[o.goal].label}`,
    `Lịch: ${o.daysPerWeek} buổi mỗi tuần`,
    `Dụng cụ: ${EQUIPMENT_LABEL[o.equipment]}`,
    o.injuries.length > 0
      ? `Tránh bài tải vùng: ${o.injuries.map((z) => INJURY_LABEL[z]).join(", ")}`
      : "Không có vùng cần tránh",
    "Ghép bài theo trình độ và thời gian mỗi buổi",
  ];
}

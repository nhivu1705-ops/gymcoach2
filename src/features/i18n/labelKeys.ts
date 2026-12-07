// Khoá dịch cho nhãn lấy từ lib/ (mục tiêu, vùng đau). Lib vẫn trả tiếng Việt cho các chỗ không dịch được,
// nên component đổi code sang khoá rồi gọi t(), để một bảng dùng chung cho mọi màn hình.
import type { Goal } from "@/lib/session/plan";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import type { MessageKey } from "@/lib/i18n/i18n";

export const GOAL_KEY: Record<Goal, { label: MessageKey; desc: MessageKey }> = {
  base: { label: "prog.goal.base.label", desc: "prog.goal.base.desc" },
  fatloss: { label: "prog.goal.fatloss.label", desc: "prog.goal.fatloss.desc" },
  muscle: { label: "prog.goal.muscle.label", desc: "prog.goal.muscle.desc" },
};

export const INJURY_MSG_KEY: Record<InjuryZone, MessageKey> = {
  knee: "ob.injury.knee",
  wrist: "ob.injury.wrist",
  lowerBack: "ob.injury.lowerBack",
  shoulder: "ob.injury.shoulder",
};

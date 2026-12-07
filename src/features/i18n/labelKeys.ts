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

// Nhóm cơ và cấp độ của bài tập trong thư viện (giá trị lấy từ data/exercises)
export const GROUP_KEY: Record<string, MessageKey> = {
  all: "lib.group.all",
  arms: "lib.group.arms",
  hips: "lib.group.hips",
  legs: "lib.group.legs",
  chest_back: "lib.group.chest_back",
  core: "lib.group.core",
  fullbody: "lib.group.fullbody",
  yoga: "lib.group.yoga",
};

export const DIFFICULTY_KEY: Record<"basic" | "intermediate" | "advanced", MessageKey> = {
  basic: "lib.diff.basic",
  intermediate: "lib.diff.intermediate",
  advanced: "lib.diff.advanced",
};

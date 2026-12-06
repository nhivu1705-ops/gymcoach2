// Tính BMR, TDEE và chia macros theo mục tiêu. Hàm thuần, không đọc DOM hay localStorage.

export type Sex = "male" | "female";
export type TrainingFrequency = "none" | "1-2" | "3-4" | "5+";
export type Goal = "fatloss" | "maintain" | "muscle";

export interface Profile {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  frequency: TrainingFrequency;
  goal: Goal;
}

/** Hệ số vận động theo số buổi tập mỗi tuần. */
export const ACTIVITY_FACTOR: Record<TrainingFrequency, number> = {
  none: 1.2,
  "1-2": 1.375,
  "3-4": 1.55,
  "5+": 1.725,
};

export const FREQUENCY_LABEL: Record<TrainingFrequency, string> = {
  none: "Ít vận động",
  "1-2": "1–2 buổi/tuần",
  "3-4": "3–4 buổi/tuần",
  "5+": "5 buổi trở lên",
};

/** Điều chỉnh calo, protein theo g/kg và tỉ lệ chất béo theo mục tiêu. */
export const GOAL_RULES: Record<Goal, { label: string; kcalFactor: number; proteinPerKg: number; fatShare: number }> = {
  fatloss: { label: "Giảm mỡ", kcalFactor: 0.8, proteinPerKg: 2.0, fatShare: 0.25 },
  maintain: { label: "Giữ cân", kcalFactor: 1.0, proteinPerKg: 1.8, fatShare: 0.27 },
  muscle: { label: "Tăng cơ", kcalFactor: 1.1, proteinPerKg: 2.0, fatShare: 0.25 },
};

export const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 } as const;

/** Mifflin-St Jeor: 10·cân nặng + 6.25·chiều cao − 5·tuổi + 5 (nam) hoặc −161 (nữ). */
export function bmr(p: Pick<Profile, "sex" | "age" | "heightCm" | "weightKg">): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return p.sex === "male" ? base + 5 : base - 161;
}

/** Không bao giờ đặt mục tiêu calo dưới BMR, và mỗi lần đổi tối đa 300 kcal. */
export const MAX_KCAL_STEP = 300;

/** Mục tiêu calo nhỏ nhất an toàn: làm tròn lên bội 10 của BMR. */
export function kcalFloor(bmrKcal: number): number {
  return Math.ceil(bmrKcal / 10) * 10;
}

/**
 * Đổi mục tiêu calo từ `current` sang `proposed` theo giới hạn an toàn.
 * Kết quả không thấp hơn BMR và không đổi quá MAX_KCAL_STEP so với hiện tại.
 * Hàm thuần: không đọc trạng thái, chỉ trả về giá trị mới và có bị cắt hay không.
 */
export function safeKcalChange(
  bmrKcal: number,
  current: number,
  proposed: number,
): { kcal: number; clamped: boolean } {
  const floor = kcalFloor(bmrKcal);
  const low = Math.max(floor, current - MAX_KCAL_STEP);
  const high = current + MAX_KCAL_STEP;
  const kcal = Math.min(Math.max(proposed, low), Math.max(high, floor));
  return { kcal, clamped: kcal !== proposed };
}

export function tdee(p: Pick<Profile, "sex" | "age" | "heightCm" | "weightKg" | "frequency">): number {
  return bmr(p) * ACTIVITY_FACTOR[p.frequency];
}

export function validateProfile(p: Profile): string[] {
  const errors: string[] = [];
  if (p.sex !== "male" && p.sex !== "female") errors.push("Chọn giới tính.");
  if (!Number.isFinite(p.age) || p.age < 14 || p.age > 90) errors.push("Tuổi phải từ 14 đến 90.");
  if (!Number.isFinite(p.heightCm) || p.heightCm < 120 || p.heightCm > 230) errors.push("Chiều cao phải từ 120 đến 230 cm.");
  if (!Number.isFinite(p.weightKg) || p.weightKg < 30 || p.weightKg > 250) errors.push("Cân nặng phải từ 30 đến 250 kg.");
  if (!(p.frequency in ACTIVITY_FACTOR)) errors.push("Chọn tần suất tập.");
  if (!(p.goal in GOAL_RULES)) errors.push("Chọn mục tiêu.");
  return errors;
}

export interface Targets {
  bmr: number;
  tdee: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Phần trăm calo của từng chất nhằm hiển thị thanh tỉ lệ. */
  shares: { protein: number; carbs: number; fat: number };
}

/** Tính mục tiêu calo và macros hằng ngày. Trả về lỗi nếu hồ sơ không hợp lệ. */
export function computeTargets(p: Profile): { ok: true; targets: Targets } | { ok: false; errors: string[] } {
  const errors = validateProfile(p);
  if (errors.length) return { ok: false, errors };

  const rule = GOAL_RULES[p.goal];
  const b = bmr(p);
  const t = tdee(p);
  // Sàn BMR: giảm mỡ với ít vận động có thể rơi xuống dưới BMR nếu không chặn
  const kcal = Math.max(kcalFloor(b), Math.round((t * rule.kcalFactor) / 10) * 10);
  const protein = Math.round(rule.proteinPerKg * p.weightKg);
  const fat = Math.round((kcal * rule.fatShare) / KCAL_PER_G.fat);
  const carbs = Math.max(0, Math.round((kcal - protein * KCAL_PER_G.protein - fat * KCAL_PER_G.fat) / KCAL_PER_G.carbs));

  const pK = protein * KCAL_PER_G.protein;
  const cK = carbs * KCAL_PER_G.carbs;
  const fK = fat * KCAL_PER_G.fat;
  const sum = pK + cK + fK || 1;

  return {
    ok: true,
    targets: {
      bmr: Math.round(b),
      tdee: Math.round(t),
      kcal,
      protein,
      carbs,
      fat,
      shares: { protein: pK / sum, carbs: cK / sum, fat: fK / sum },
    },
  };
}

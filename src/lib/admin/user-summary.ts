// Tóm tắt dữ liệu của một người dùng để admin xem nhanh. Hàm thuần, đọc dữ liệu backup đã kiểm tra.

export interface UserSummary {
  name: string;
  goal: string | null;
  sessions: number;
  lastSession: string | null;
  latestWeightKg: number | null;
  injuries: string[];
  mistakes: number;
  hasOnboarding: boolean;
  level: string | null;
  daysPerWeek: number | null;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

export function summarizeUserData(data: Partial<Record<string, unknown>>): UserSummary {
  const onboarding = isObj(data.onboarding) ? data.onboarding : null;
  const history = Array.isArray(data.history) ? (data.history as Obj[]) : [];
  const starts = history.map((h) => String(h.startedAt ?? "")).filter(Boolean).sort();
  const body = Array.isArray(data.body) ? (data.body as Obj[]) : [];
  const latest = [...body].sort((a, b) => String(a.date).localeCompare(String(b.date))).pop();
  const mistakes = Array.isArray(data.mistakes) ? data.mistakes.length : 0;
  return {
    name: typeof onboarding?.name === "string" ? onboarding.name : "",
    goal: typeof onboarding?.goal === "string" ? onboarding.goal : typeof data.goal === "string" ? data.goal : null,
    sessions: history.length,
    lastSession: starts.length ? starts[starts.length - 1] : null,
    latestWeightKg: typeof latest?.weightKg === "number" ? latest.weightKg : null,
    injuries: Array.isArray(data.injuries) ? (data.injuries as unknown[]).filter((z): z is string => typeof z === "string") : [],
    mistakes,
    hasOnboarding: onboarding !== null,
    level: typeof onboarding?.level === "string" ? onboarding.level : null,
    daysPerWeek: typeof onboarding?.daysPerWeek === "number" ? onboarding.daysPerWeek : null,
  };
}

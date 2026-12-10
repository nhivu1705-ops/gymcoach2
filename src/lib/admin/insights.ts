// Số liệu tổng hợp cho trang tổng quan admin. Hàm thuần: nhận dữ liệu đã đọc, không đọc KV hay đồng hồ.
import { avgSeconds, photoSuccessPct, type DayStat } from "./stats";
import type { MessageKey } from "../i18n/i18n";

export const ACTIVE_WINDOW_DAYS = 7;
const DAY_MS = 86400000;

export interface InsightUser {
  verified: boolean;
  hasOnboarding: boolean;
  sessions: number;
  lastSession: string | null;
  goal: string | null;
  level: string | null;
  daysPerWeek: number | null;
  injuries: string[];
}

export interface Count { key: string; count: number }

/** Nhãn của một bước phễu được giữ dưới dạng khoá i18n, UI gọi t() để hiển thị. */
export interface FunnelStep { labelKey: MessageKey; labelVars?: Record<string, number>; count: number }

export interface Insights {
  funnel: FunnelStep[];
  goals: Count[];
  levels: Count[];
  frequency: Count[];
  injuries: Count[];
  errorTrend: { date: string; chats: number; errors: number; errorPct: number | null }[];
  photoWeeks: { labelKey: MessageKey; photos: number; avgSec: number | null; successPct: number | null }[];
}

/** Phễu chuyển đổi: mỗi bước là một tập con của bước trước, nhưng các bước không bắt buộc theo thứ tự. */
export function funnelSteps(users: InsightUser[], nowMs: number): FunnelStep[] {
  const cutoff = nowMs - ACTIVE_WINDOW_DAYS * DAY_MS;
  return [
    { labelKey: "adm.f.signup", count: users.length },
    { labelKey: "adm.f.verified", count: users.filter((u) => u.verified).length },
    { labelKey: "adm.f.onboarding", count: users.filter((u) => u.hasOnboarding).length },
    { labelKey: "adm.f.session", count: users.filter((u) => u.sessions > 0).length },
    {
      labelKey: "adm.f.active",
      labelVars: { n: ACTIVE_WINDOW_DAYS },
      count: users.filter((u) => u.lastSession !== null && Date.parse(u.lastSession) >= cutoff).length,
    },
  ];
}

/** Đếm theo giá trị, bỏ giá trị trống, xếp giảm dần theo số người. */
export function countBy(values: (string | null | undefined)[]): Count[] {
  const map = new Map<string, number>();
  for (const v of values) if (v) map.set(v, (map.get(v) ?? 0) + 1);
  return [...map.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);
}

/** Số người khai báo từng vùng đau. Một người có nhiều vùng thì được đếm ở từng vùng. */
export function injuryCounts(users: InsightUser[]): Count[] {
  return countBy(users.flatMap((u) => u.injuries));
}

/** Nhóm số buổi mỗi tuần: 1-2, 3-4, 5+. Người chưa khai báo thì không đếm. */
export function frequencyBucket(days: number | null): string | null {
  if (days === null) return null;
  if (days <= 2) return "1-2";
  if (days <= 4) return "3-4";
  return "5+";
}

/** Tỷ lệ lỗi chat theo từng ngày. Ngày không có lượt chat thì tỷ lệ là null. */
export function errorTrend(days: DayStat[]): Insights["errorTrend"] {
  return days.map((d) => ({
    date: d.date,
    chats: d.chats,
    errors: d.errors,
    errorPct: d.chats > 0 ? Math.round((d.errors / d.chats) * 100) : null,
  }));
}

/** So sánh chụp ảnh giữa hai tuần gần nhất. Mỗi tuần là 7 ngày, tuần sau nằm cuối mảng. */
export function photoWeeks(days: DayStat[]): Insights["photoWeeks"] {
  const half = Math.floor(days.length / 2);
  const parts: [MessageKey, DayStat[]][] = [
    ["adm.w.prev", days.slice(0, half)],
    ["adm.w.this", days.slice(half)],
  ];
  return parts.map(([labelKey, slice]) => {
    const photos = slice.reduce((n, d) => n + d.photos, 0);
    const photoErrors = slice.reduce((n, d) => n + d.photoErrors, 0);
    const photoMs = slice.reduce((n, d) => n + d.photoMs, 0);
    return { labelKey, photos, avgSec: avgSeconds(photos, photoMs), successPct: photoSuccessPct(photos, photoErrors) };
  });
}

export function buildInsights(users: InsightUser[], days: DayStat[], nowMs: number): Insights {
  return {
    funnel: funnelSteps(users, nowMs),
    goals: countBy(users.map((u) => u.goal)),
    levels: countBy(users.map((u) => u.level)),
    frequency: countBy(users.map((u) => frequencyBucket(u.daysPerWeek))),
    injuries: injuryCounts(users),
    errorTrend: errorTrend(days),
    photoWeeks: photoWeeks(days),
  };
}

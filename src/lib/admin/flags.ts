import { translate, type MessageKey } from "../i18n/i18n";

// Cờ bật/tắt tính năng và giới hạn dùng AI, admin chỉnh được mà không cần deploy lại. Hàm thuần.

export interface Flags {
  /** Tắt chụp ảnh tính calo khi gần chạm hạn mức Gemini. */
  photoEnabled: boolean;
  /** Tắt chat với PT, các câu tự động trả lời vẫn chạy vì không gọi AI. */
  chatEnabled: boolean;
  /** Số ảnh tối đa mỗi người đăng nhập trong một ngày. 0 nghĩa là không giới hạn. */
  photoDailyLimit: number;
}

export const DEFAULT_FLAGS: Flags = { photoEnabled: true, chatEnabled: true, photoDailyLimit: 20 };

/** Giới hạn cho phép nhập tay, tránh số vô lý làm hỏng cấu hình. */
export const PHOTO_LIMIT_MAX = 1000;

/** Đọc cờ từ kho. Dữ liệu sai kiểu thì dùng giá trị mặc định của từng trường. */
export function parseFlags(raw: unknown): Flags {
  const o = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const limit = typeof o.photoDailyLimit === "number" && Number.isInteger(o.photoDailyLimit) && o.photoDailyLimit >= 0 && o.photoDailyLimit <= PHOTO_LIMIT_MAX
    ? o.photoDailyLimit
    : DEFAULT_FLAGS.photoDailyLimit;
  return {
    photoEnabled: typeof o.photoEnabled === "boolean" ? o.photoEnabled : DEFAULT_FLAGS.photoEnabled,
    chatEnabled: typeof o.chatEnabled === "boolean" ? o.chatEnabled : DEFAULT_FLAGS.chatEnabled,
    photoDailyLimit: limit,
  };
}

/** Kiểm tra dữ liệu gửi lên từ admin. Trả về lỗi tiếng Việt hoặc cờ đã chuẩn hoá. */
type FlagVars = Record<string, string | number>;
export type FlagsResult = { ok: true; flags: Flags } | { ok: false; error: string; key: MessageKey; vars?: FlagVars };

export function validateFlags(raw: unknown): FlagsResult {
  if (typeof raw !== "object" || raw === null) return { ok: false, error: translate("vi", "adm.v.flagsShape"), key: "adm.v.flagsShape" };
  const o = raw as Record<string, unknown>;
  if (typeof o.photoEnabled !== "boolean" || typeof o.chatEnabled !== "boolean") {
    return { ok: false, error: translate("vi", "adm.v.switch"), key: "adm.v.switch" };
  }
  if (typeof o.photoDailyLimit !== "number" || !Number.isInteger(o.photoDailyLimit) || o.photoDailyLimit < 0 || o.photoDailyLimit > PHOTO_LIMIT_MAX) {
    return { ok: false, error: translate("vi", "adm.v.photoLimit", { max: PHOTO_LIMIT_MAX }), key: "adm.v.photoLimit", vars: { max: PHOTO_LIMIT_MAX } };
  }
  return { ok: true, flags: parseFlags(o) };
}

/** Đã dùng hết hạn mức trong ngày chưa. `usedAfter` là số lần đã tính cả lượt hiện tại. */
export function photoLimitReached(usedAfter: number, limit: number): boolean {
  return limit > 0 && usedAfter > limit;
}

/** Số người dùng hoạt động: một người được đếm một lần dù đồng bộ nhiều lần. */
export function countActive(daily: string[][]): number {
  return new Set(daily.flat()).size;
}

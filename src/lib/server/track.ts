// Ghi số liệu ẩn danh theo ngày. Lỗi ghi không được làm hỏng tính năng chính.
import { kv, kvReady } from "./kv";
import { dayKey } from "./flags";

/** Cộng dồn các trường đếm của ngày hôm nay, ví dụ { photos: 1, photoMs: 820 }. */
export async function trackDay(fields: Record<string, number>): Promise<void> {
  if (!kvReady()) return;
  try {
    const key = `gc:day:${dayKey()}`;
    for (const [name, value] of Object.entries(fields)) {
      if (value !== 0) await kv(["HINCRBY", key, name, Math.round(value)]);
    }
  } catch {
    /* bỏ qua */
  }
}

const ACTIVE_TTL_SECONDS = 8 * 86400;

/** Ghi nhận người dùng có đồng bộ dữ liệu hôm nay, để tính DAU/WAU. Chỉ lưu email trong tập của ngày. */
export async function trackActive(email: string): Promise<void> {
  if (!kvReady()) return;
  try {
    const key = `gc:active:${dayKey()}`;
    await kv(["SADD", key, email]);
    await kv(["EXPIRE", key, ACTIVE_TTL_SECONDS]);
  } catch {
    /* bỏ qua */
  }
}

/** Đếm lượt dùng trong ngày của một người, trả về số lần sau khi cộng. Hết hạn sau 2 ngày. */
export async function bumpUserPhotoCount(email: string): Promise<number | null> {
  if (!kvReady()) return null;
  try {
    const key = `gc:photo:${email}:${dayKey()}`;
    const used = Number(await kv(["HINCRBY", key, "n", 1]));
    if (used === 1) await kv(["EXPIRE", key, 2 * 86400]);
    return used;
  } catch {
    return null;
  }
}

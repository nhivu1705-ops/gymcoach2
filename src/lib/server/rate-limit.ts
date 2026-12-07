// Đếm lượt theo khoá trên Upstash. Lỗi kho dữ liệu thì cho qua: bộ đếm hỏng không được chặn người dùng thật.
import { kv, kvReady } from "./kv";
import { isOverLimit } from "../rate-limit/limit";

const DAY_SECONDS = 60 * 60 * 26; // dư vài giờ để khoá không bị xoá giữa ngày

/** Trả về true nếu lượt này còn trong hạn mức. */
export async function hitRateLimit(key: string, limit: number): Promise<boolean> {
  if (!kvReady()) return true;
  try {
    const count = Number(await kv(["INCR", key]));
    if (count === 1) await kv(["EXPIRE", key, DAY_SECONDS]);
    return !isOverLimit(count, limit);
  } catch {
    return true;
  }
}

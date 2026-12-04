// Đọc và ghi cờ tính năng trong kho dữ liệu. Không có kho hoặc lỗi đọc thì dùng mặc định, không làm sập app.
import { DEFAULT_FLAGS, parseFlags, type Flags } from "@/lib/admin/flags";
import { kv, kvReady } from "./kv";

export const FLAGS_KEY = "gc:flags";

export async function loadFlags(): Promise<Flags> {
  if (!kvReady()) return DEFAULT_FLAGS;
  try {
    const raw = await kv(["GET", FLAGS_KEY]);
    return parseFlags(typeof raw === "string" ? JSON.parse(raw) : null);
  } catch {
    return DEFAULT_FLAGS;
  }
}

export async function saveFlags(flags: Flags): Promise<void> {
  await kv(["SET", FLAGS_KEY, JSON.stringify(flags)]);
}

/** Ngày theo UTC, dùng làm khoá cho mọi số liệu theo ngày. */
export function dayKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

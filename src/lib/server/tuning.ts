// Đọc và ghi tinh chỉnh bài tập trong kho. Không có kho hoặc dữ liệu hỏng thì dùng mặc định, không làm sập app.
import { BASE_EXERCISES } from "@/lib/pose/exercises";
import { DEFAULT_TUNING_FILE, parseTuningFile, TUNING_KEY, type TuningFile } from "@/lib/pose/tuning";
import { kv, kvReady } from "./kv";

export async function loadTuningFile(): Promise<TuningFile> {
  if (!kvReady()) return DEFAULT_TUNING_FILE;
  try {
    const raw = await kv(["GET", TUNING_KEY]);
    return parseTuningFile(typeof raw === "string" ? JSON.parse(raw) : null, BASE_EXERCISES);
  } catch {
    return DEFAULT_TUNING_FILE;
  }
}

export async function saveTuningFile(file: TuningFile): Promise<void> {
  await kv(["SET", TUNING_KEY, JSON.stringify(file)]);
}

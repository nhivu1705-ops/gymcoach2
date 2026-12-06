// Ghi chú do người dùng tự thêm để AI nhớ qua các cuộc trò chuyện (ví dụ "đầu gối trái đau khi xuống cầu thang").
// Đây là dữ liệu người dùng viết, không phải lệnh cho AI; khi gửi đi được ghi rõ là ghi chú. Hàm thuần.
export interface MemoryNote {
  id: string;
  text: string;
  /** Thời điểm ghi, ISO. */
  createdAt: string;
}

export const MEMORY_KEY = "gymcoach.coachmemory.v1";
export const MAX_MEMORY_NOTES = 20;
export const MAX_MEMORY_LEN = 120;

export const isMemoryNote = (v: unknown): v is MemoryNote => {
  if (typeof v !== "object" || v === null) return false;
  const n = v as Record<string, unknown>;
  return (
    typeof n.id === "string" &&
    typeof n.text === "string" &&
    n.text.trim().length > 0 &&
    n.text.length <= MAX_MEMORY_LEN &&
    typeof n.createdAt === "string" &&
    !Number.isNaN(Date.parse(n.createdAt))
  );
};

export const isMemoryList = (v: unknown): v is MemoryNote[] => Array.isArray(v) && v.every(isMemoryNote);

/** Thêm ghi chú mới. Ghi chú rỗng hoặc quá dài bị bỏ qua; giữ tối đa số lượng quy định, bỏ cái cũ nhất. */
export function addMemoryNote(list: readonly MemoryNote[], text: string, id: string, createdAt: string): MemoryNote[] {
  const clean = text.trim();
  if (clean.length === 0 || clean.length > MAX_MEMORY_LEN) return [...list];
  return [...list, { id, text: clean, createdAt }].slice(-MAX_MEMORY_NOTES);
}

export function removeMemoryNote(list: readonly MemoryNote[], id: string): MemoryNote[] {
  return list.filter((n) => n.id !== id);
}

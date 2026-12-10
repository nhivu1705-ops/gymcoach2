// Nhớ các câu AI đã nói trong một hiệp để lần sau không lặp lại và có thể nối tiếp.
// Chỉ giữ vài câu gần nhất: prompt nhỏ, chi phí thấp, và câu cũ của rep trước không còn liên quan.

export const LINE_MEMORY_SIZE = 6;

export interface LineMemory {
  push(text: string): void;
  /** Các câu gần nhất, cũ trước mới sau. */
  recent(): string[];
  clear(): void;
}

export function createLineMemory(max = LINE_MEMORY_SIZE): LineMemory {
  let lines: string[] = [];
  return {
    push(text) {
      const t = text.trim();
      if (t === "") return;
      lines.push(t);
      if (lines.length > max) lines = lines.slice(lines.length - max);
    },
    recent() {
      return [...lines];
    },
    clear() {
      lines = [];
    },
  };
}

// Lưu hội thoại chat trên thiết bị: giữ tối đa vài chục tin và kiểm tra dữ liệu trước khi dùng. Hàm thuần.
import { readJSON, writeJSON, type StorageLike } from "../storage";
import type { ChatMessage } from "./context";

export const CHAT_HISTORY_KEY = "gymcoach.chat.v1";
export const MAX_STORED = 40;

export const isChatMessageList = (v: unknown): v is ChatMessage[] =>
  Array.isArray(v) &&
  v.length <= MAX_STORED &&
  v.every((m) => {
    if (typeof m !== "object" || m === null) return false;
    const o = m as Record<string, unknown>;
    return (o.role === "user" || o.role === "assistant") && typeof o.text === "string" && o.text.length <= 2000 && (o.auto === undefined || typeof o.auto === "boolean");
  });

export function loadChat(store?: StorageLike): ChatMessage[] | null {
  return readJSON<ChatMessage[] | null>(CHAT_HISTORY_KEY, (v): v is ChatMessage[] | null => v === null || isChatMessageList(v), null, store);
}

export function saveChat(messages: readonly ChatMessage[], store?: StorageLike): boolean {
  return writeJSON(CHAT_HISTORY_KEY, messages.slice(-MAX_STORED), store);
}

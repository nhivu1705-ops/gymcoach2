import { describe, expect, it } from "vitest";
import { CHAT_HISTORY_KEY, isChatMessageList, loadChat, MAX_STORED, saveChat } from "@/lib/coach-chat/history";
import { memoryStore } from "../helpers";

describe("lưu hội thoại", () => {
  it("lưu rồi đọc lại đúng, chỉ giữ tin gần nhất", () => {
    const store = memoryStore();
    const many = Array.from({ length: MAX_STORED + 5 }, (_, i) => ({ role: "user" as const, text: `tin ${i}` }));
    saveChat(many, store);
    const back = loadChat(store)!;
    expect(back).toHaveLength(MAX_STORED);
    expect(back[back.length - 1].text).toBe(`tin ${MAX_STORED + 4}`);
    expect(store.data.has(CHAT_HISTORY_KEY)).toBe(true);
  });
  it("dữ liệu hỏng thì bỏ qua", () => {
    const store = memoryStore();
    store.setItem(CHAT_HISTORY_KEY, '[{"role":"hacker","text":"x"}]');
    expect(loadChat(store)).toBeNull();
    expect(isChatMessageList([{ role: "assistant", text: "ok", auto: true }])).toBe(true);
  });
});

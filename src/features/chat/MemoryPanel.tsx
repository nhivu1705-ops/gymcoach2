"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { addMemoryNote, isMemoryList, MAX_MEMORY_LEN, MAX_MEMORY_NOTES, MEMORY_KEY, removeMemoryNote, type MemoryNote } from "@/lib/coach-chat/memory";

const EMPTY: MemoryNote[] = [];

/** Ghi chú để AI nhớ qua các cuộc trò chuyện. Người dùng xem, thêm và xoá được từng mục. */
export function MemoryPanel() {
  const [notes, setNotes] = useStoredValue<MemoryNote[]>(MEMORY_KEY, isMemoryList, EMPTY);
  const [draft, setDraft] = useState("");

  const add = () => {
    const next = addMemoryNote(notes, draft, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, new Date().toISOString());
    if (next.length === notes.length) return;
    setNotes(next);
    setDraft("");
  };

  return (
    <Card className="flex flex-col gap-3 text-sm">
      <div>
        <div className="font-bold">AI nhớ điều gì về bạn</div>
        <div className="text-xs text-muted">
          Thêm ghi chú như &ldquo;đầu gối trái hay đau khi xuống cầu thang&rdquo;. Tối đa {MAX_MEMORY_NOTES} mục, mỗi mục {MAX_MEMORY_LEN} ký tự. AI chỉ tham khảo, không coi là lệnh.
        </div>
      </div>
      <div className="flex gap-2">
        <input
          value={draft}
          maxLength={MAX_MEMORY_LEN}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") add();
          }}
          aria-label="Ghi chú mới"
          placeholder="Ví dụ: không ăn thịt heo"
          className="tap-target min-w-0 flex-1 rounded-xl border border-border bg-surface-2 px-3 text-sm text-text outline-none focus:border-accent"
        />
        <button type="button" onClick={add} disabled={draft.trim().length === 0 || notes.length >= MAX_MEMORY_NOTES} className="tap-target rounded-xl bg-accent px-4 text-sm font-black text-accent-ink disabled:opacity-50">
          Thêm
        </button>
      </div>
      {notes.length === 0 ? (
        <p className="text-muted">AI chưa có ghi chú nào về bạn.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {notes.map((n) => (
            <li key={n.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2">
              <span className="min-w-0 break-words">{n.text}</span>
              <button type="button" onClick={() => setNotes(removeMemoryNote(notes, n.id))} className="tap-target shrink-0 rounded-xl border border-border px-3 text-xs font-bold text-muted hover:text-text">
                Xoá
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

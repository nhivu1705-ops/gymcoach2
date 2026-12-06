"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import {
  addTempChange,
  isTempChangeList,
  removeTempChange,
  TEMP_CHANGES_KEY,
  upcomingOrActive,
  type TempChange,
  type TempKind,
} from "@/lib/session/temporary";

const EMPTY: TempChange[] = [];
const KIND_LABEL: Record<TempKind, string> = {
  illness: "Ốm, nghỉ hẳn",
  travel: "Đi công tác, đổi bài",
  deload: "Tuần giảm tải",
};

/** Thẻ nhập thay đổi tạm thời: ốm, đi công tác, tuần giảm tải. Hết ngày kết thúc thì app tự về lịch cũ. */
export function TempChangeCard({ todayKey }: { todayKey: string }) {
  const [list, setList] = useStoredValue<TempChange[]>(TEMP_CHANGES_KEY, isTempChangeList, EMPTY);
  const [kind, setKind] = useState<TempKind>("illness");
  const [start, setStart] = useState(todayKey);
  const [end, setEnd] = useState(todayKey);
  const [error, setError] = useState<string | null>(null);

  const shown = upcomingOrActive(todayKey, list);

  const add = () => {
    const next = addTempChange(list, { kind, start, end });
    if (next.length === list.length) {
      setError("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.");
      return;
    }
    setError(null);
    setList(next);
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-sm font-bold">Thay đổi tạm thời</div>
        <div className="text-xs text-muted">Ốm, đi công tác hoặc tuần giảm tải. Đi công tác: lịch dùng bài không cần dụng cụ. Ốm và giảm tải: trang Hôm nay chỉ nhắc, không đổi số hiệp hay tải.</div>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
        <label className="flex flex-col gap-1 text-xs font-bold text-muted">
          Loại
          <select value={kind} onChange={(e) => setKind(e.target.value as TempKind)} className="tap-target rounded-xl border border-border bg-surface-2 px-3 text-sm text-text">
            {(Object.keys(KIND_LABEL) as TempKind[]).map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-bold text-muted">
          Từ ngày
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="tap-target rounded-xl border border-border bg-surface-2 px-3 text-sm text-text" />
        </label>
        <label className="flex flex-col gap-1 text-xs font-bold text-muted">
          Đến ngày
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="tap-target rounded-xl border border-border bg-surface-2 px-3 text-sm text-text" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={add} className="tap-target rounded-xl bg-accent px-5 text-sm font-black text-accent-ink">
          Thêm thay đổi
        </button>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-muted">Chưa có thay đổi nào sắp tới.</p>
      ) : (
        <ul className="flex flex-col gap-2 text-sm">
          {shown.map((c) => {
            // Chỉ số trong danh sách gốc, để xoá đúng mục dù danh sách hiển thị đã lọc
            const index = list.indexOf(c);
            return (
              <li key={`${c.kind}-${c.start}-${c.end}-${index}`} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2">
                <span>
                  <span className="font-bold">{KIND_LABEL[c.kind]}</span>
                  <span className="text-muted"> · {c.start} → {c.end}</span>
                </span>
                <button type="button" onClick={() => setList(removeTempChange(list, index))} className="tap-target rounded-xl border border-border px-3 text-xs font-bold text-muted hover:text-text">
                  Xoá
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

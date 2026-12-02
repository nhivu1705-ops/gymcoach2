"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { buildBackup, restoreBackup, validateBackup, type BackupSummary, type BackupName } from "@/lib/backup/backup";
import { localDateKey } from "@/lib/progress/history";
import type { StorageLike } from "@/lib/storage";

// Bộ nhớ trình duyệt, hoặc null nếu bị chặn
function browserStore(): StorageLike | null {
  try {
    const ls = globalThis.localStorage;
    return ls ? ls : null;
  } catch {
    return null;
  }
}

interface Pending {
  data: Partial<Record<BackupName, unknown>>;
  summary: BackupSummary;
  fileName: string;
}

/** Xuất toàn bộ dữ liệu ra file JSON, và nhập lại có bước kiểm tra và xác nhận. */
export function BackupPanel() {
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const exportNow = () => {
    setErrors([]);
    const store = browserStore();
    if (!store) {
      setErrors(["Trình duyệt đang chặn bộ nhớ, không xuất được dữ liệu."]);
      return;
    }
    const now = new Date();
    const file = buildBackup(store, now);
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gymcoach-backup-${localDateKey(now)}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Đã tạo file sao lưu.");
  };

  const chooseFile = async (file: File) => {
    setErrors([]);
    setMessage(null);
    setPending(null);
    let raw: unknown;
    try {
      raw = JSON.parse(await file.text());
    } catch {
      setErrors(["File không phải JSON hợp lệ."]);
      return;
    }
    const checked = validateBackup(raw);
    if (!checked.ok) {
      setErrors(checked.errors);
      return;
    }
    setPending({ data: checked.data, summary: checked.summary, fileName: file.name });
  };

  const confirmRestore = () => {
    const store = browserStore();
    if (!store || !pending) {
      setErrors(["Không ghi được dữ liệu vì bộ nhớ trình duyệt đang bị chặn."]);
      return;
    }
    const result = restoreBackup(pending.data, store);
    if (result.failed.length > 0) {
      setErrors([`Không ghi được: ${result.failed.join(", ")}. Dữ liệu cũ có thể chưa được thay đổi hết.`]);
      return;
    }
    // Tải lại trang để mọi màn hình đọc dữ liệu mới
    window.location.reload();
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="font-bold">Sao lưu & khôi phục</div>
        <p className="mt-1 text-sm text-muted">
          Dữ liệu chỉ nằm trên trình duyệt này. Xuất ra file để giữ lại, hoặc nhập lại khi đổi máy hoặc xoá dữ liệu trình duyệt.
        </p>
      </div>

      <button type="button" onClick={exportNow} className="rounded-xl border border-accent px-4 py-3 text-sm font-bold text-accent">
        Xuất dữ liệu ra file
      </button>

      <label className="flex cursor-pointer flex-col gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold hover:border-accent">
        Nhập dữ liệu từ file sao lưu
        <input
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void chooseFile(file);
            e.target.value = "";
          }}
        />
      </label>

      {pending && (
        <div className="flex flex-col gap-3 rounded-xl border border-accent/60 p-4 text-sm">
          <div className="font-bold">Kiểm tra xong: {pending.fileName}</div>
          <ul className="flex flex-col gap-1 text-muted">
            <li>{pending.summary.sessions} buổi tập trong lịch sử</li>
            <li>{pending.summary.routines} buổi tập tùy chỉnh</li>
            <li>{pending.summary.favorites} thực đơn yêu thích</li>
            <li>{pending.summary.hasProfile ? "Có thông số cơ thể" : "Không có thông số cơ thể"}</li>
          </ul>
          <p className="text-danger">Thao tác này sẽ thay thế dữ liệu hiện có trên trình duyệt này.</p>
          <div className="flex gap-2">
            <button type="button" onClick={confirmRestore} className="flex-1 rounded-xl bg-danger px-3 py-2.5 font-bold text-white">
              Ghi đè dữ liệu hiện tại
            </button>
            <button type="button" onClick={() => setPending(null)} className="rounded-xl border border-border px-3 py-2.5 text-muted">
              Huỷ
            </button>
          </div>
        </div>
      )}

      {errors.length > 0 && (
        <ul role="alert" className="flex flex-col gap-1 text-sm text-danger">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {message && <p className="text-sm text-accent">{message}</p>}
    </Card>
  );
}

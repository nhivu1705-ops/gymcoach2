"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { buildBackup, restoreBackup, validateBackup, type BackupSummary, type BackupName } from "@/lib/backup/backup";
import { localDateKey } from "@/lib/progress/history";
import { useLocale } from "@/features/i18n/LocaleProvider";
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
  const { t } = useLocale();
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const exportNow = () => {
    setErrors([]);
    const store = browserStore();
    if (!store) {
      setErrors([t("bak.blocked")]);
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
    setMessage(t("bak.exported"));
  };

  const chooseFile = async (file: File) => {
    setErrors([]);
    setMessage(null);
    setPending(null);
    let raw: unknown;
    try {
      raw = JSON.parse(await file.text());
    } catch {
      setErrors([t("bak.notJson")]);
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
      setErrors([t("bak.noWrite")]);
      return;
    }
    const result = restoreBackup(pending.data, store);
    if (result.failed.length > 0) {
      setErrors([t("bak.writeFailed", { list: result.failed.join(", ") })]);
      return;
    }
    // Tải lại trang để mọi màn hình đọc dữ liệu mới
    window.location.reload();
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="font-bold">{t("bak.title")}</div>
        <p className="mt-1 text-sm text-muted">
          {t("bak.desc")}
        </p>
      </div>

      <button type="button" onClick={exportNow} className="rounded-xl border border-accent px-4 py-3 text-sm font-bold text-accent">
        {t("bak.export")}
      </button>

      <label className="flex cursor-pointer flex-col gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold hover:border-accent">
        {t("bak.import")}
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
          <div className="font-bold">{t("bak.checked", { file: pending.fileName })}</div>
          <ul className="flex flex-col gap-1 text-muted">
            <li>{t("bak.sessions", { n: pending.summary.sessions })}</li>
            <li>{t("bak.routines", { n: pending.summary.routines })}</li>
            <li>{t("bak.favorites", { n: pending.summary.favorites })}</li>
            <li>{pending.summary.hasProfile ? t("bak.hasProfile") : t("bak.noProfile")}</li>
          </ul>
          <p className="text-danger">{t("bak.warn")}</p>
          <div className="flex gap-2">
            <button type="button" onClick={confirmRestore} className="flex-1 rounded-xl bg-danger px-3 py-2.5 font-bold text-text">
              {t("bak.overwrite")}
            </button>
            <button type="button" onClick={() => setPending(null)} className="rounded-xl border border-border px-3 py-2.5 text-muted">
              {t("bak.cancel")}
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

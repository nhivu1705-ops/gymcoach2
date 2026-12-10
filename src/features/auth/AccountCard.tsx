"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { buildBackup } from "@/lib/backup/backup";
import { clearLocalData, SESSION_CHANGED } from "./SyncBridge";
import { useMe } from "./useMe";
import { useLocale } from "@/features/i18n/LocaleProvider";

// Thông tin tài khoản và đăng xuất. Trước khi thoát, đẩy dữ liệu mới nhất lên máy chủ và xoá khỏi máy này.
export function AccountCard() {
  const { t } = useLocale();
  const me = useMe();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  if (me.state !== "user") return null;

  const logout = async () => {
    setBusy(true);
    try {
      await fetch("/api/data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildBackup(localStorage, new Date())),
        keepalive: true,
      });
    } catch {
      /* nếu không đẩy được thì vẫn đăng xuất; dữ liệu gần nhất có thể chưa lên */
    }
    await fetch("/api/auth/logout", { method: "POST" });
    clearLocalData();
    window.dispatchEvent(new Event(SESSION_CHANGED));
    router.push("/auth");
    router.refresh();
  };

  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("acc.label")}</div>
        <div className="mt-1 truncate font-black">{me.name || me.email}</div>
        <div className="truncate text-xs text-muted">{me.email}</div>
      </div>
      <button type="button" onClick={logout} disabled={busy} className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text disabled:opacity-40">
        {busy ? t("acc.loggingOut") : t("acc.logout")}
      </button>
    </Card>
  );
}

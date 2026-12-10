"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { HISTORY_KEY, isSessionRecord, type SessionRecord } from "@/lib/progress/history";
import { ReminderCard } from "@/features/progress/ReminderCard";
import { VoiceSettingsCard } from "@/features/progress/VoiceSettingsCard";
import { BackupPanel } from "@/features/progress/BackupPanel";
import { AccountCard } from "@/features/auth/AccountCard";

const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);
const EMPTY: SessionRecord[] = [];

// Cài đặt tách riêng khỏi Tiến độ: nhắc tập và giọng nói là tuỳ chọn ứng dụng, không phải số liệu tập.
export function SettingsApp() {
  const { t } = useLocale();
  const [history] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY);
  return (
    <>
      <PageHeader title={t("settings.title")} description={t("settings.desc")} />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <AccountCard />
        <ReminderCard sessions={history} />
        <VoiceSettingsCard />
        <BackupPanel />
      </div>
    </>
  );
}

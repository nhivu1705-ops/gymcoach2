"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardApp } from "./DashboardApp";
import { LoadingPanel } from "@/components/ui/LoadingPanel";
import { LandingPage } from "./LandingPage";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useMe } from "@/features/auth/useMe";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { SYNC_DONE } from "@/features/auth/SyncBridge";
import { isOnboarding, ONBOARDING_KEY, type Onboarding } from "@/lib/onboarding/onboarding";

const isOnboardingOrNull = (v: unknown): v is Onboarding | null => v === null || isOnboarding(v);
const SYNC_WAIT_MS = 5000;

// Luồng vào app: khách thấy trang giới thiệu, admin vào khu quản trị, người dùng đã đăng nhập
// thì chờ đồng bộ xong rồi mới quyết định làm bảng hỏi hay vào Tổng quan.
export function HomeGate() {
  const router = useRouter();
  const me = useMe();
  const { t } = useLocale();
  const [onboarding] = useStoredValue<Onboarding | null>(ONBOARDING_KEY, isOnboardingOrNull, null);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    if (me.state !== "user") return;
    const done = () => setSynced(true);
    window.addEventListener(SYNC_DONE, done);
    const t = window.setTimeout(done, SYNC_WAIT_MS);
    return () => {
      window.removeEventListener(SYNC_DONE, done);
      window.clearTimeout(t);
    };
  }, [me.state]);

  useEffect(() => {
    if (me.state === "admin") router.replace("/admin");
    if (me.state === "user" && synced && onboarding === null) router.replace("/onboarding");
  }, [me.state, synced, onboarding, router]);

  if (me.state === "loading") return <LoadingPanel label={t("home.opening")} />;
  if (me.state === "guest") return <LandingPage />;
  if (me.state === "admin") return null;
  if (!synced) return <LoadingPanel label={t("home.syncing")} />;
  if (onboarding === null) return null;
  return <DashboardApp onboarding={onboarding} />;
}

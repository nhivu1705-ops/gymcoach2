"use client";

import { DashboardApp } from "./DashboardApp";
import { LandingPage } from "./LandingPage";
import { useStoredValue } from "@/hooks/useStoredValue";
import { isOnboarding, ONBOARDING_KEY, type Onboarding } from "@/lib/onboarding/onboarding";

const isOnboardingOrNull = (v: unknown): v is Onboarding | null => v === null || isOnboarding(v);

// Chưa trả lời bảng hỏi thì hiện trang giới thiệu, đã trả lời thì vào Tổng quan
export function HomeGate() {
  const [onboarding] = useStoredValue<Onboarding | null>(ONBOARDING_KEY, isOnboardingOrNull, null);
  if (onboarding === null) return <LandingPage />;
  return <DashboardApp onboarding={onboarding} />;
}

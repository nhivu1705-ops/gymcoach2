"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { useMe } from "@/features/auth/useMe";
import { SESSION_CHANGED } from "@/features/auth/SyncBridge";
import { OverviewPanel } from "./OverviewPanel";
import { SettingsPanel } from "./SettingsPanel";
import { ExerciseTuningPanel } from "./ExerciseTuningPanel";
import { CommunityPanel } from "./CommunityPanel";
import { PtInboxPanel } from "./PtInboxPanel";
import { QuestionsPanel, RulesEditor, UsagePanel, UsersPanel, type AdminTab } from "./AdminApp";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";

const SECTIONS: { tab: AdminTab; href: string; label: MessageKey; title: MessageKey; description: MessageKey }[] = [
  { tab: "overview", href: "/admin", label: "adm.s.overview.label", title: "adm.s.overview.title", description: "adm.s.overview.desc" },
  { tab: "users", href: "/admin/users", label: "adm.s.users.label", title: "adm.s.users.title", description: "adm.s.users.desc" },
  { tab: "usage", href: "/admin/usage", label: "adm.s.usage.label", title: "adm.s.usage.title", description: "adm.s.usage.desc" },
  { tab: "rules", href: "/admin/rules", label: "adm.s.rules.label", title: "adm.s.rules.title", description: "adm.s.rules.desc" },
  { tab: "questions", href: "/admin/questions", label: "adm.s.questions.label", title: "adm.s.questions.title", description: "adm.s.questions.desc" },
  { tab: "ptchat", href: "/admin/pt-chat", label: "adm.s.ptchat.label", title: "adm.s.ptchat.title", description: "adm.s.ptchat.desc" },
  { tab: "community", href: "/admin/community", label: "adm.s.community.label", title: "adm.s.community.title", description: "adm.s.community.desc" },
  { tab: "exercises", href: "/admin/exercises", label: "adm.s.exercises.label", title: "adm.s.exercises.title", description: "adm.s.exercises.desc" },
  { tab: "settings", href: "/admin/settings", label: "adm.s.settings.label", title: "adm.s.settings.title", description: "adm.s.settings.desc" },
];

// Nhóm mục để người quản trị tìm nhanh: theo dõi, xử lý nội dung, rồi cấu hình hệ thống.
const ADMIN_GROUPS: { label: MessageKey; tabs: AdminTab[] }[] = [
  { label: "adm.g.watch", tabs: ["overview", "users", "usage", "questions"] },
  { label: "adm.g.content", tabs: ["ptchat", "community", "rules"] },
  { label: "adm.g.system", tabs: ["exercises", "settings"] },
];

// Khung khu quản trị: chỉ hiện cho tài khoản admin. Người thường thấy thông báo và nút đăng nhập.
export function AdminScreen({ tab }: { tab: AdminTab }) {
  const me = useMe();
  const router = useRouter();
  const { t } = useLocale();

  if (me.state === "loading") return <PageHeader eyebrow={t("adm.eyebrow")} title={t("adm.guard.loading")} />;
  if (me.state !== "admin") {
    return (
      <>
        <PageHeader eyebrow={t("adm.eyebrow")} title={t("adm.guard.title")} />
        <div className="p-5 md:p-8">
          <Card className="flex flex-col gap-3">
            <p className="text-sm text-muted">{t("adm.guard.body")}</p>
            <Link href="/auth" className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink">{t("adm.guard.login")}</Link>
          </Card>
        </div>
      </>
    );
  }

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event(SESSION_CHANGED));
    router.push("/auth");
    router.refresh();
  };

  const current = SECTIONS.find((s) => s.tab === tab) ?? SECTIONS[0];

  return (
    <>
      <PageHeader
        eyebrow={t("adm.eyebrowMain", { email: me.email })}
        title={t(current.title)}
        description={t(current.description)}
        action={
          <button type="button" onClick={logout} className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">
            {t("adm.logout")}
          </button>
        }
      />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <nav aria-label={t("adm.navAria")} className="flex flex-col gap-3">
          {ADMIN_GROUPS.map((g) => (
            <div key={g.label} className="flex flex-wrap items-center gap-2">
              <span className="w-full text-[11px] font-bold uppercase tracking-[0.2em] text-muted md:w-24 md:shrink-0">{t(g.label)}</span>
              {g.tabs.map((tabKey) => {
                const s = SECTIONS.find((x) => x.tab === tabKey);
                if (!s) return null;
                const active = s.tab === tab;
                return (
                  <Link
                    key={s.tab}
                    href={s.href}
                    aria-current={active ? "page" : undefined}
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                      active ? "border-accent bg-accent text-accent-ink" : "border-border bg-card text-muted hover:border-accent/50 hover:text-text"
                    }`}
                  >
                    {t(s.label)}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        {tab === "overview" && <OverviewPanel />}
        {tab === "users" && <UsersPanel />}
        {tab === "rules" && <RulesEditor />}
        {tab === "questions" && <QuestionsPanel />}
        {tab === "usage" && <UsagePanel />}
        {tab === "settings" && <SettingsPanel />}
        {tab === "exercises" && <ExerciseTuningPanel />}
        {tab === "community" && <CommunityPanel />}
        {tab === "ptchat" && <PtInboxPanel />}
      </div>
    </>
  );
}

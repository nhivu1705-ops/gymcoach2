"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_NAV_ITEMS, NAV_ITEMS, type NavItem } from "./nav-items";
import { useMe } from "@/features/auth/useMe";
import { NavIcon } from "./NavIcon";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { LanguageSwitch } from "@/features/i18n/LanguageSwitch";

// Sidebar cho màn hình từ md trở lên. Nhóm "Thêm" được gập lại để năm mục phụ không làm rối menu chính.
export function SideNav() {
  const pathname = usePathname();
  const me = useMe();
  const { t } = useLocale();
  if (pathname === "/auth") return null;
  const items = me.state === "admin" ? ADMIN_NAV_ITEMS : NAV_ITEMS;
  const main = items.filter((item) => item.group !== "nav.group.more");
  const more = items.filter((item) => item.group === "nav.group.more");

  const renderItems = (list: readonly NavItem[]) =>
    list.map((item, i) => {
      const active = pathname === item.href;
      // Tiêu đề nhóm chỉ hiện khi bắt đầu một nhóm mới, để các mục cùng việc đứng cạnh nhau
      const newGroup = item.group !== undefined && item.group !== list[i - 1]?.group;
      return (
        <Fragment key={item.href}>
          {newGroup && (
            <div className="mt-4 px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-muted first:mt-0">
              {t(item.group!)}
            </div>
          )}
          <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              active ? "bg-accent/12 text-accent" : "text-muted hover:bg-surface-2 hover:text-text"
            }`}
          >
            {active && (
              <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-accent shadow-[0_0_12px_var(--color-accent)]" />
            )}
            <NavIcon name={item.icon} className="h-5 w-5" />
            {t(item.label)}
          </Link>
        </Fragment>
      );
    });

  return (
    <aside className="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:gap-1 md:self-start md:border-r md:border-border md:bg-surface/90 md:p-4 md:backdrop-blur-xl">
      <div className="mb-6 flex items-center gap-3 px-2">
        <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-xl bg-cta text-cta-ink">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" /></svg>
        </span>
        <div className="leading-none">
          <div className="text-base font-black tracking-tight">GymCoach</div>
          <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.25em] text-muted">{t("nav.brandTag")}</div>
        </div>
      </div>
      <nav aria-label={t("nav.aria.main")} className="flex flex-col gap-1">
        {renderItems(main)}
        {more.length > 0 && (
          <details open={more.some((item) => item.href === pathname)} className="group mt-4">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-muted hover:text-text">
              {t("nav.group.more")}
              <span aria-hidden className="transition-transform group-open:rotate-90">›</span>
            </summary>
            <div className="flex flex-col gap-1">{renderItems(more)}</div>
          </details>
        )}
      </nav>
      <div className="mt-auto pt-4">
        <LanguageSwitch />
      </div>
    </aside>
  );
}

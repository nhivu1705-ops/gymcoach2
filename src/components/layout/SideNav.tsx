"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_NAV_ITEMS, NAV_ITEMS } from "./nav-items";
import { useMe } from "@/features/auth/useMe";
import { NavIcon } from "./NavIcon";

// Sidebar cho màn hình từ md trở lên
export function SideNav() {
  const pathname = usePathname();
  const me = useMe();
  if (pathname === "/auth") return null;
  // Khách ở trang giới thiệu dùng top navbar riêng, không có sidebar
  if (pathname === "/" && me.state === "guest") return null;
  const items = me.state === "admin" ? ADMIN_NAV_ITEMS : NAV_ITEMS;
  return (
    <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:gap-1 md:border-r md:border-white/[0.06] md:bg-[#0D1424] md:p-4">
      <div className="mb-6 px-2 text-lg font-black tracking-tight">
        GYM<span className="text-accent">COACH</span>
      </div>
      <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                active ? "border border-accent/20 bg-accent/15 text-accent" : "border border-transparent text-muted hover:bg-white/5 hover:text-text"
              }`}
            >
              {active && (
                <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-accent shadow-[0_0_12px_var(--color-accent)]" />
              )}
              <NavIcon name={item.icon} className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

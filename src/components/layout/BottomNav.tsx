"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_NAV_ITEMS, NAV_ITEMS } from "./nav-items";
import { useMe } from "@/features/auth/useMe";
import { NavIcon } from "./NavIcon";

// Thanh điều hướng nổi kiểu "glass dock" trên điện thoại, ẩn từ md trở lên.
// Đáy cách mép màn hình và tránh vùng an toàn của iPhone.
export function BottomNav() {
  const pathname = usePathname();
  const me = useMe();
  if (pathname === "/auth") return null;
  if (pathname === "/" && me.state === "guest") return null;
  const items = me.state === "admin" ? ADMIN_NAV_ITEMS : NAV_ITEMS;
  const mobileItems = items.filter((item) => item.mobile);
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-3 z-50 rounded-3xl border border-white/[0.08] bg-slate-900/75 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl md:hidden"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <ul className="grid gap-1 p-1.5" style={{ gridTemplateColumns: `repeat(${mobileItems.length}, minmax(0, 1fr))` }}>
        {mobileItems.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[10px] font-semibold transition-colors ${
                  active ? "border border-accent/20 bg-accent/15 text-accent" : "border border-transparent text-muted hover:text-text"
                }`}
              >
                <NavIcon name={item.icon} className={`h-6 w-6 ${active ? "drop-shadow-[0_0_6px_rgba(16,185,129,0.6)]" : ""}`} />
                {item.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

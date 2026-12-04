"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./nav-items";
import { NavIcon } from "./NavIcon";

// Thanh điều hướng nổi kiểu "glass dock" trên điện thoại, ẩn từ md trở lên.
// Đáy cách mép màn hình và tránh vùng an toàn của iPhone.
export function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/auth") return null;
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-3 z-50 rounded-3xl border border-white/10 bg-zinc-900/70 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl md:hidden"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <ul className="grid grid-cols-5 gap-1 p-1.5">
        {NAV_ITEMS.filter((item) => item.mobile).map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[10px] font-semibold transition-colors ${
                  active ? "bg-accent/15 text-accent" : "text-muted hover:text-text"
                }`}
              >
                <NavIcon name={item.icon} className={`h-6 w-6 ${active ? "drop-shadow-[0_0_6px_rgba(198,255,0,0.6)]" : ""}`} />
                {item.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

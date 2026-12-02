"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./nav-items";
import { NavIcon } from "./NavIcon";

const ICONS = ["coach", "library", "nutrition", "progress"] as const;

// Thanh điều hướng nổi kiểu "glass dock" trên điện thoại, ẩn từ md trở lên.
// Đáy cách mép màn hình và tránh vùng an toàn của iPhone.
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-3 z-50 rounded-3xl border border-white/10 bg-zinc-900/70 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl md:hidden"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <ul className="grid grid-cols-4 gap-1 p-1.5">
        {NAV_ITEMS.map((item, i) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition-colors ${
                  active ? "bg-accent/15 text-accent" : "text-muted hover:text-text"
                }`}
              >
                <NavIcon name={ICONS[i]} className={`h-6 w-6 ${active ? "drop-shadow-[0_0_6px_rgba(212,255,58,0.6)]" : ""}`} />
                {item.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

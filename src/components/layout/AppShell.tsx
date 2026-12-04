import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { SideNav } from "./SideNav";
import { LanguageSwitch } from "@/features/i18n/LanguageSwitch";

// Khung chung: sidebar trên desktop, bottom nav trên điện thoại.
// pb-20 chừa chỗ cho bottom nav để nội dung không bị che.
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <SideNav />
      <main className="flex min-w-0 flex-1 flex-col pb-24 md:pb-0">{children}</main>
      {/* Điện thoại: nút ngôn ngữ ở góc trên phải, sidebar đã có nút riêng trên desktop */}
      <div className="fixed right-3 z-50 md:hidden" style={{ top: "calc(0.75rem + env(safe-area-inset-top, 0px))" }}>
        <LanguageSwitch compact />
      </div>
      <BottomNav />
    </div>
  );
}

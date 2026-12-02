import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { SideNav } from "./SideNav";

// Khung chung: sidebar trên desktop, bottom nav trên điện thoại.
// pb-20 chừa chỗ cho bottom nav để nội dung không bị che.
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <SideNav />
      <main className="flex min-w-0 flex-1 flex-col pb-24 md:pb-0">{children}</main>
      <BottomNav />
    </div>
  );
}

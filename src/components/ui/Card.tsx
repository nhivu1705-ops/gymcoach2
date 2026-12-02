import type { ReactNode } from "react";

// Thẻ có chiều sâu: nền kính tối, viền mảnh, lún nhẹ khi bấm
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-white/10 bg-zinc-900/70 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-sm transition-transform duration-150 active:scale-[0.98] ${className}`}
    >
      {children}
    </section>
  );
}

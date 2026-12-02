import type { ReactNode } from "react";

// Thẻ có chiều sâu: nền tối có gradient nhẹ từ trên xuống, viền rất mảnh, lún nhẹ khi bấm
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-white/[0.08] bg-card bg-gradient-to-b from-white/[0.04] to-transparent p-5 shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-transform duration-150 active:scale-[0.98] ${className}`}
    >
      {children}
    </section>
  );
}

import type { ReactNode } from "react";

// Thẻ có chiều sâu: nền tối có gradient nhẹ từ trên xuống, viền rất mảnh, lún nhẹ khi bấm
/** tone="gradient" tô nền bằng một gradient màu, dùng cho thẻ số liệu nổi bật. */
export type CardTone = "default" | "lime" | "violet" | "blue" | "rose";
const TONE_BG: Record<Exclude<CardTone, "default">, string> = {
  lime: "bg-[image:var(--gradient-lime)] text-accent-ink border-transparent",
  violet: "bg-[image:var(--gradient-violet)] text-white border-transparent",
  blue: "bg-[image:var(--gradient-blue)] text-white border-transparent",
  rose: "bg-[image:var(--gradient-rose)] text-white border-transparent",
};

export function Card({ children, className = "", tone = "default" }: { children: ReactNode; className?: string; tone?: CardTone }) {
  const toneClass = tone === "default" ? "border-white/[0.08] bg-card bg-gradient-to-b from-white/[0.04] to-transparent" : TONE_BG[tone];
  return (
    <section
      className={`rounded-2xl border p-5 shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-transform duration-150 active:scale-[0.98] ${toneClass} ${className}`}
    >
      {children}
    </section>
  );
}

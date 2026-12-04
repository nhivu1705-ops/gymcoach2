import type { ReactNode } from "react";

// Thẻ kính mờ: nền slate trong suốt, blur, viền mảnh sáng lên khi di chuột
/** tone="gradient" tô nền bằng một gradient màu, dùng cho thẻ số liệu nổi bật. */
export type CardTone = "default" | "lime" | "violet" | "blue" | "rose";
const TONE_BG: Record<Exclude<CardTone, "default">, string> = {
  lime: "bg-[image:var(--gradient-accent)] text-accent-ink border-transparent",
  violet: "bg-[image:var(--gradient-violet)] text-white border-transparent",
  blue: "bg-[image:var(--gradient-blue)] text-white border-transparent",
  rose: "bg-[image:var(--gradient-rose)] text-white border-transparent",
};

export function Card({ children, className = "", tone = "default" }: { children: ReactNode; className?: string; tone?: CardTone }) {
  const toneClass =
    tone === "default"
      ? "border-white/[0.08] bg-slate-800/45 backdrop-blur-md shadow-lg shadow-black/20 hover:border-white/[0.16]"
      : TONE_BG[tone];
  return (
    <section
      className={`rounded-2xl border p-5 transition-all duration-200 active:scale-[0.99] ${toneClass} ${className}`}
    >
      {children}
    </section>
  );
}

import type { ReactNode } from "react";

// Thẻ có chiều sâu: nền tối có gradient nhẹ từ trên xuống, viền rất mảnh, lún nhẹ khi bấm
/** tone="gradient" tô nền bằng một gradient màu, dùng cho thẻ số liệu nổi bật. */
export type CardTone = "default" | "lime" | "violet" | "blue" | "rose";
const TONE_BG: Record<Exclude<CardTone, "default">, string> = {
  // Nền lime nhạt nên chữ phải đậm (cta-ink), chữ trắng sẽ mờ
  lime: "bg-[image:var(--gradient-lime)] text-cta-ink border-transparent",
  violet: "bg-[image:var(--gradient-violet)] text-white border-transparent",
  blue: "bg-[image:var(--gradient-blue)] text-white border-transparent",
  rose: "bg-[image:var(--gradient-rose)] text-white border-transparent",
};

export function Card({ children, className = "", tone = "default" }: { children: ReactNode; className?: string; tone?: CardTone }) {
  // Nền sáng: dùng token, không phủ lớp trắng (trên nền sáng lớp đó không nhìn thấy)
  const toneClass = tone === "default" ? "border-border bg-card" : TONE_BG[tone];
  return (
    <section
      className={`rounded-3xl border p-5 shadow-[0_10px_30px_rgba(0,0,0,0.3)] transition-transform duration-150 active:scale-[0.98] ${toneClass} ${className}`}
    >
      {children}
    </section>
  );
}

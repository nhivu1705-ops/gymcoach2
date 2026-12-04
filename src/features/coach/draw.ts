// Vẽ khung xương lên canvas. Đoạn và chấm đang lỗi được tô đỏ, còn lại xanh lime.
import type { Landmarks } from "@/lib/pose/landmarks";
import type { Joint } from "@/lib/pose/landmarks";
import { skeletonDots, skeletonSegments } from "@/lib/pose/skeleton";

export const COLOR_OK = "#10b981";
export const COLOR_FAULT = "#ff5c5c";

export function drawSkeleton(canvas: HTMLCanvasElement, lm: Landmarks | null, highlight: readonly Joint[]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (!lm) return;

  // Nét vẽ có quầng sáng nhẹ: lime khi đúng, đỏ khi đang lỗi
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(3, W / 160);
  for (const seg of skeletonSegments(lm, highlight)) {
    const color = seg.faulty ? COLOR_FAULT : COLOR_OK;
    ctx.shadowColor = color;
    ctx.shadowBlur = Math.max(6, W / 60);
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(seg.a.x * W, seg.a.y * H);
    ctx.lineTo(seg.b.x * W, seg.b.y * H);
    ctx.stroke();
  }

  // Khớp: chấm màu có lõi trắng sắc nét
  const r = Math.max(4, W / 110);
  for (const dot of skeletonDots(lm, highlight)) {
    const color = dot.faulty ? COLOR_FAULT : COLOR_OK;
    ctx.shadowColor = color;
    ctx.shadowBlur = Math.max(8, W / 50);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(dot.p.x * W, dot.p.y * H, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(dot.p.x * W, dot.p.y * H, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
}

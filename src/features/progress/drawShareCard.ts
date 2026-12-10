// Vẽ thẻ chia sẻ 9:16 lên canvas. Canvas không đọc được token CSS, nên bảng màu ở đây đồng bộ thủ công với globals.css.
import type { ShareCardData } from "@/lib/progress/share";

/** Nhãn đã dịch để vẽ lên ảnh; component truyền vào theo ngôn ngữ đang chọn. */
export type ShareCardLabels = {
  reps: string;
  form: string;
  streak: string;
  days: (n: number) => string;
  exercises: string;
  noExercises: string;
  regions: string;
  footer: string;
};

export const SHARE_W = 1080;
export const SHARE_H = 1920;

const C = {
  bg: "#09090b",
  card: "#141418",
  text: "#fafafa",
  muted: "#a1a1aa",
  accent: "#c6ff00",
  accentInk: "#09090b",
  line: "rgba(255,255,255,0.08)",
};
const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Cắt chữ dài bằng dấu … để không tràn khung. */
function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t}…`;
}

export function drawShareCard(ctx: CanvasRenderingContext2D, d: ShareCardData, L: ShareCardLabels) {
  const W = SHARE_W;
  const H = SHARE_H;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  // Nền tối, quầng lime ở đỉnh
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, H * 0.5);
  glow.addColorStop(0, "rgba(198,255,0,0.18)");
  glow.addColorStop(1, "rgba(198,255,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Thương hiệu
  ctx.font = `800 58px ${FONT}`;
  ctx.fillStyle = C.text;
  ctx.fillText("GYM", 80, 150);
  const gymW = ctx.measureText("GYM").width;
  ctx.fillStyle = C.accent;
  ctx.fillText("COACH", 80 + gymW, 150);

  // Tiêu đề và ngày
  ctx.fillStyle = C.text;
  ctx.font = `800 104px ${FONT}`;
  ctx.fillText(fit(ctx, d.title, W - 160), 80, 320);
  ctx.fillStyle = C.muted;
  ctx.font = `500 46px ${FONT}`;
  ctx.fillText(d.dateLabel, 80, 390);

  // Khung số chính: rep chuẩn
  rr(ctx, 80, 450, W - 160, 500, 48);
  ctx.fillStyle = C.card;
  ctx.fill();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = C.accent;
  ctx.font = `900 280px ${FONT}`;
  ctx.fillText(String(d.validTotal), W / 2, 760);
  ctx.fillStyle = C.muted;
  ctx.font = `600 52px ${FONT}`;
  ctx.fillText(L.reps, W / 2, 850);
  ctx.textAlign = "left";

  // Hai ô nhỏ: form và chuỗi ngày
  const boxes: Array<[string, string, number]> = [
    [L.form, `${d.formPct}%`, 80],
    [L.streak, L.days(d.streak), W / 2 + 20],
  ];
  for (const [label, value, x] of boxes) {
    rr(ctx, x, 990, W / 2 - 100, 260, 40);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.font = `600 40px ${FONT}`;
    ctx.fillText(label, x + 48, 1070);
    ctx.fillStyle = C.text;
    ctx.font = `900 84px ${FONT}`;
    ctx.fillText(value, x + 48, 1190);
  }

  // Bài đã tập
  ctx.fillStyle = C.muted;
  ctx.font = `700 40px ${FONT}`;
  ctx.fillText(L.exercises.toUpperCase(), 80, 1360);
  ctx.fillStyle = C.text;
  ctx.font = `600 56px ${FONT}`;
  const list = d.exercises.length ? d.exercises.join(" · ") : L.noExercises;
  ctx.fillText(fit(ctx, list, W - 160), 80, 1440);

  // Vùng cơ đã tập: chip có viền lime
  ctx.fillStyle = C.muted;
  ctx.font = `700 40px ${FONT}`;
  ctx.fillText(L.regions.toUpperCase(), 80, 1550);
  let cx = 80;
  let cy = 1600;
  ctx.font = `700 44px ${FONT}`;
  for (const r of d.regions) {
    const w = ctx.measureText(r.label).width + 60;
    if (cx + w > W - 80) {
      cx = 80;
      cy += 110;
    }
    rr(ctx, cx, cy, w, 84, 42);
    ctx.fillStyle = "rgba(198,255,0,0.12)";
    ctx.fill();
    ctx.strokeStyle = C.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = C.accent;
    ctx.fillText(r.label, cx + 30, cy + 56);
    cx += w + 22;
  }

  // Chân trang
  ctx.fillStyle = C.muted;
  ctx.font = `600 42px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText(L.footer, W / 2, H - 120);
}

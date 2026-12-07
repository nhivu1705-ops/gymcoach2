"use client";

import { buildFigure, CANVAS, type Joint } from "@/lib/library/figure";
import { FIGURES } from "@/data/figures";
import { useLocale } from "@/features/i18n/LocaleProvider";

// Các đoạn cơ thể nối giữa hai khớp, kèm độ dày (đơn vị khung 200×200) để trông như người thay vì que xương.
// Độ dày gần đúng: thân lớn nhất, đùi dày hơn cẳng chân, tay mảnh hơn chân.
const BONES: ReadonlyArray<readonly [Joint, Joint, number]> = [
  ["neck", "hip", 17],
  ["neck", "elbow", 8],
  ["elbow", "hand", 6],
  ["hip", "knee", 12],
  ["knee", "foot", 8],
];
const HEAD_RADIUS = 9;
// Màu theo token của nền sáng (xem globals.css): thân đậm, đường đất và lưới xanh rêu nhạt.
const BODY = "#14291f";
// Quần áo tách màu để người đọc phân biệt thân, tay và chân khi hình nhỏ.
const SHIRT = "#1d6e63";
const ARM = "#3f6b5a";
const DUR = "2.4s";
const LIME = "#1d6e63";

function anim(attr: string, a: number, b: number) {
  return <animate attributeName={attr} values={`${a};${b};${a}`} keyTimes="0;0.5;1" dur={DUR} repeatCount="indefinite" calcMode="linear" />;
}

/** Minh họa tư thế động trên nền lưới kỹ thuật: hai pha lặp lại, các khớp chính sáng lime. */
export function PoseFigure({ exerciseId, label, compact = false }: { exerciseId: string; label: string; compact?: boolean }) {
  const { t } = useLocale();
  const phases = FIGURES[exerciseId];
  if (!phases) return null;
  const up = buildFigure(phases.up);
  const down = buildFigure(phases.down);
  return (
    <figure className="flex w-full flex-col items-center gap-2">
      <div
        className={
          compact
            ? "relative w-full max-w-[150px]"
            : "relative w-full max-w-[220px] overflow-hidden rounded-2xl border border-border bg-surface"
        }
      >
        <svg viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`} className="block w-full" role="img" aria-label={t("lib.pose.aria", { label })}>
          <defs>
            <pattern id="pose-grid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M16 0H0V16" fill="none" stroke="#1d4a35" strokeOpacity="0.08" />
            </pattern>
            <radialGradient id="pose-glow" cx="50%" cy="60%" r="50%">
              <stop offset="0%" stopColor={LIME} stopOpacity="0.12" />
              <stop offset="100%" stopColor={LIME} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={CANVAS.width} height={CANVAS.height} fill="url(#pose-grid)" />
          <rect width={CANVAS.width} height={CANVAS.height} fill="url(#pose-glow)" />
          <line x1="10" y1={CANVAS.ground} x2={CANVAS.width - 10} y2={CANVAS.ground} stroke={LIME} strokeOpacity="0.35" strokeWidth="2" />
          <ellipse cx={CANVAS.width / 2} cy={CANVAS.ground + 3} rx="46" ry="5" fill="#14291f" fillOpacity="0.14" />
          {BONES.map(([a, b, width]) => (
            <line key={`${a}-${b}`} x1={up[a].x} y1={up[a].y} x2={up[b].x} y2={up[b].y} stroke={a === "neck" && b === "hip" ? SHIRT : a === "neck" || a === "elbow" ? ARM : BODY} strokeWidth={width} strokeLinecap="round">
              {anim("x1", up[a].x, down[a].x)}
              {anim("y1", up[a].y, down[a].y)}
              {anim("x2", up[b].x, down[b].x)}
              {anim("y2", up[b].y, down[b].y)}
            </line>
          ))}
          <circle cx={up.head.x} cy={up.head.y} r={HEAD_RADIUS} fill={BODY} stroke={LIME} strokeOpacity="0.5" strokeWidth="2">
            {anim("cx", up.head.x, down.head.x)}
            {anim("cy", up.head.y, down.head.y)}
          </circle>
          {(["knee", "elbow"] as const).map((j) => (
            <circle key={j} cx={up[j].x} cy={up[j].y} r="3.5" fill={LIME}>
              {anim("cx", up[j].x, down[j].x)}
              {anim("cy", up[j].y, down[j].y)}
            </circle>
          ))}
          {(["hand", "foot"] as const).map((j) => (
            <circle key={j} cx={up[j].x} cy={up[j].y} r="4.5" fill={BODY}>
              {anim("cx", up[j].x, down[j].x)}
              {anim("cy", up[j].y, down[j].y)}
            </circle>
          ))}
        </svg>
      </div>
      {!compact && <figcaption className="text-xs text-muted">{t("lib.pose.caption")}</figcaption>}
    </figure>
  );
}

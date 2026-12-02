import { buildFigure, CANVAS, type Joint } from "@/lib/library/figure";
import { FIGURES } from "@/data/figures";

// Các đoạn xương nối giữa hai khớp
const BONES: ReadonlyArray<readonly [Joint, Joint]> = [
  ["head", "neck"],
  ["neck", "hip"],
  ["neck", "elbow"],
  ["elbow", "hand"],
  ["hip", "knee"],
  ["knee", "foot"],
];
const JOINTS: Joint[] = ["head", "neck", "elbow", "hand", "hip", "knee", "foot"];
const DUR = "2.4s";
const LIME = "#d4ff3a";

function anim(attr: string, a: number, b: number) {
  return <animate attributeName={attr} values={`${a};${b};${a}`} keyTimes="0;0.5;1" dur={DUR} repeatCount="indefinite" calcMode="linear" />;
}

/** Minh họa tư thế động trên nền lưới kỹ thuật: hai pha lặp lại, các khớp chính sáng lime. */
export function PoseFigure({ exerciseId, label, compact = false }: { exerciseId: string; label: string; compact?: boolean }) {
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
            : "relative w-full max-w-[220px] overflow-hidden rounded-2xl border border-white/10 bg-zinc-950"
        }
      >
        <svg viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`} className="block w-full" role="img" aria-label={`Minh họa tư thế ${label}`}>
          <defs>
            <pattern id="pose-grid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M16 0H0V16" fill="none" stroke="white" strokeOpacity="0.06" />
            </pattern>
            <radialGradient id="pose-glow" cx="50%" cy="60%" r="50%">
              <stop offset="0%" stopColor={LIME} stopOpacity="0.12" />
              <stop offset="100%" stopColor={LIME} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={CANVAS.width} height={CANVAS.height} fill="url(#pose-grid)" />
          <rect width={CANVAS.width} height={CANVAS.height} fill="url(#pose-glow)" />
          <line x1="10" y1={CANVAS.ground} x2={CANVAS.width - 10} y2={CANVAS.ground} stroke={LIME} strokeOpacity="0.35" strokeWidth="2" />
          {BONES.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={up[a].x} y1={up[a].y} x2={up[b].x} y2={up[b].y} stroke="rgba(255,255,255,0.85)" strokeWidth="5" strokeLinecap="round">
              {anim("x1", up[a].x, down[a].x)}
              {anim("y1", up[a].y, down[a].y)}
              {anim("x2", up[b].x, down[b].x)}
              {anim("y2", up[b].y, down[b].y)}
            </line>
          ))}
          {JOINTS.map((j) => (
            <g key={j}>
              <circle cx={up[j].x} cy={up[j].y} r="7" fill={LIME} opacity="0.9">
                {anim("cx", up[j].x, down[j].x)}
                {anim("cy", up[j].y, down[j].y)}
              </circle>
              <circle cx={up[j].x} cy={up[j].y} r="2.6" fill="#ffffff">
                {anim("cx", up[j].x, down[j].x)}
                {anim("cy", up[j].y, down[j].y)}
              </circle>
            </g>
          ))}
        </svg>
      </div>
      {!compact && <figcaption className="text-xs text-muted">Minh họa: lặp lại hai pha, chỉ mang tính tham khảo tư thế.</figcaption>}
    </figure>
  );
}

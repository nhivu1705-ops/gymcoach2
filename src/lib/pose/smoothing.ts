// Làm mượt toạ độ khớp bằng bộ lọc One Euro: giảm rung khi đứng yên, vẫn bám kịp khi động tác nhanh.
// Hàm thuần: thời gian (ms) được truyền vào, không đọc đồng hồ hệ thống.

export interface OneEuroOptions {
  /** Độ mượt khi gần như đứng yên (Hz). Nhỏ hơn thì mượt hơn. */
  minCutoff: number;
  /** Độ bám khi chuyển động nhanh. Lớn hơn thì bám nhanh hơn nhưng dễ rung hơn. */
  beta: number;
  /** Lọc riêng cho tốc độ thay đổi (Hz). */
  dCutoff: number;
  /** Quá khoảng này (ms) không có dữ liệu thì bắt đầu lại từ đầu. */
  resetGapMs: number;
}

export const DEFAULT_ONE_EURO: OneEuroOptions = { minCutoff: 1.2, beta: 0.05, dCutoff: 1, resetGapMs: 500 };

interface Channel {
  x: number;
  dx: number;
  t: number;
}

const alphaFor = (cutoff: number, dtSec: number) => {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dtSec);
};

/** Bộ lọc cho một giá trị vô hướng. Gọi `filter` theo thứ tự thời gian. */
export function createOneEuro(opts: OneEuroOptions = DEFAULT_ONE_EURO) {
  let ch: Channel | null = null;
  return {
    filter(value: number, tMs: number): number {
      if (ch === null || tMs - ch.t > opts.resetGapMs || tMs <= ch.t) {
        ch = { x: value, dx: 0, t: tMs };
        return value;
      }
      const dt = (tMs - ch.t) / 1000;
      const rawDx = (value - ch.x) / dt;
      const dxHat = ch.dx + alphaFor(opts.dCutoff, dt) * (rawDx - ch.dx);
      const cutoff = opts.minCutoff + opts.beta * Math.abs(dxHat);
      const xHat = ch.x + alphaFor(cutoff, dt) * (value - ch.x);
      ch = { x: xHat, dx: dxHat, t: tMs };
      return xHat;
    },
    reset() {
      ch = null;
    },
  };
}

export interface Point2 {
  x: number;
  y: number;
}

/**
 * Làm mượt cả bộ khớp. Giữ nguyên visibility, z và các trường khác của từng điểm.
 * Khi mất người (lm null) thì gọi reset để lần sau không nối với dữ liệu cũ.
 */
export function createPoseSmoother<T extends Point2>(opts: OneEuroOptions = DEFAULT_ONE_EURO) {
  let xs: ReturnType<typeof createOneEuro>[] = [];
  let ys: ReturnType<typeof createOneEuro>[] = [];
  return {
    apply(lm: readonly T[], tMs: number): T[] {
      if (xs.length !== lm.length) {
        xs = lm.map(() => createOneEuro(opts));
        ys = lm.map(() => createOneEuro(opts));
      }
      return lm.map((p, i) => ({ ...p, x: xs[i].filter(p.x, tMs), y: ys[i].filter(p.y, tMs) }));
    },
    reset() {
      xs = [];
      ys = [];
    },
  };
}

// Quyết định khi nào được chụp ảnh lỗi: có thời gian chờ giữa hai ảnh và giới hạn số ảnh mỗi hiệp. Hàm thuần.

export interface SnapshotPolicyOptions {
  /** Khoảng cách tối thiểu giữa hai ảnh (ms). */
  cooldownMs: number;
  /** Tối đa số ảnh trong một hiệp. */
  maxPerSet: number;
}

export const DEFAULT_SNAPSHOT_POLICY: SnapshotPolicyOptions = { cooldownMs: 8000, maxPerSet: 3 };

export function createSnapshotPolicy(opts: SnapshotPolicyOptions = DEFAULT_SNAPSHOT_POLICY) {
  let lastAt = Number.NEGATIVE_INFINITY;
  let taken = 0;
  return {
    /** Gọi khi có lỗi form. Trả về true nếu nên chụp và đã ghi nhận lần chụp này. */
    shouldCapture(tMs: number): boolean {
      if (taken >= opts.maxPerSet) return false;
      if (tMs - lastAt < opts.cooldownMs) return false;
      lastAt = tMs;
      taken += 1;
      return true;
    },
    /** Gọi khi bắt đầu hiệp mới. */
    resetSet() {
      taken = 0;
      lastAt = Number.NEGATIVE_INFINITY;
    },
  };
}

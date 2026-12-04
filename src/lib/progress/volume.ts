// Khối lượng tập mỗi tuần theo nhóm cơ, so với các mốc MV/MEV/MAV/MRV. Hàm thuần.
// Mốc là số hiệp làm việc trực tiếp mỗi tuần, lấy theo hướng dẫn phổ biến. Đây là ước lượng: app đếm mọi hiệp có vùng đó.

export const VOLUME_LANDMARKS = { MV: 4, MEV: 8, MAV: 12, MRV: 20 } as const;

export type VolumeBand = "below-maintenance" | "maintenance" | "growing" | "high" | "over-recovery";

export const BAND_LABEL: Record<VolumeBand, string> = {
  "below-maintenance": "Dưới mức duy trì",
  maintenance: "Đang duy trì",
  growing: "Đang phát triển tốt",
  high: "Nhiều, theo dõi phục hồi",
  "over-recovery": "Quá nhiều, nên giảm",
};

export function volumeBand(sets: number): VolumeBand {
  if (sets < VOLUME_LANDMARKS.MV) return "below-maintenance";
  if (sets < VOLUME_LANDMARKS.MEV) return "maintenance";
  if (sets < VOLUME_LANDMARKS.MAV) return "growing";
  if (sets <= VOLUME_LANDMARKS.MRV) return "high";
  return "over-recovery";
}

/** Tỷ lệ thanh tiến độ, tối đa 100% ở mức MRV. */
export function volumePct(sets: number): number {
  return Math.min(100, Math.round((sets / VOLUME_LANDMARKS.MRV) * 100));
}
